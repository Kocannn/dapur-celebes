import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import type { Config, Context } from '@netlify/functions'
import { getStore } from '@netlify/blobs'
import sharp from 'sharp'
import {
  BATAS,
  validasiEditKontribusi,
  validasiHapusKontribusi,
  validasiKontribusi,
} from '../../src/lib/aturan-kontribusi'
import {
  buatPrEditKontribusi,
  buatPrHapusKontribusi,
  buatPrKontribusi,
  cekBatasAntrean,
  GalatAntreanPenuh,
  GalatResepTerkunci,
  GalatResepTidakDitemukan,
  GalatSlugKonflik,
  GalatTidakAdaPerubahan,
  type KonfigGitHub,
} from '../lib/github'

const MAKS_BODY_BYTE = 1_000_000
const WAKTU_ISI_MIN_MS = 4000
const BATAS_IP_PER_JAM = 3
const JENDELA_IP_MS = 60 * 60 * 1000
const BATAS_GLOBAL_PER_HARI = 30
const TARGET_FOTO_BYTE = 300 * 1024
const REGEX_BASE64 = /^[A-Za-z0-9+/]+={0,2}$/
const REGEX_REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/

function responJson(
  status: number,
  payload: { ok: boolean; pesan: string; galat?: Record<string, string> }
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

function normalisasiOrigin(nilai: string): string | null {
  try {
    return new URL(nilai.trim()).origin
  } catch {
    return null
  }
}

function kumpulkanOriginDiizinkan(): Set<string> {
  const hasil = new Set<string>()
  const kandidat = [
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    process.env.DEPLOY_URL,
    ...(process.env.KONTRIBUSI_ORIGIN_TAMBAHAN ?? '').split(','),
  ]

  for (const item of kandidat) {
    if (!item) continue
    const norm = normalisasiOrigin(item)
    if (norm) hasil.add(norm)
  }

  return hasil
}

function cekMagicBytesGambar(buf: Buffer): boolean {
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true
  }
  if (
    buf.length >= 3 &&
    buf[0] === 0xff &&
    buf[1] === 0xd8 &&
    buf[2] === 0xff
  ) {
    return true
  }
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return true
  }
  return false
}

async function prosesFotoServer(
  fotoMentah: unknown
): Promise<{ ok: true; buffer: Buffer } | { ok: false; pesan: string }> {
  if (
    typeof fotoMentah !== 'object' ||
    fotoMentah === null ||
    Array.isArray(fotoMentah)
  ) {
    return { ok: false, pesan: 'Format data foto tidak valid.' }
  }

  const data = (fotoMentah as Record<string, unknown>).data
  if (
    typeof data !== 'string' ||
    data.length === 0 ||
    data.length > 750_000 ||
    !REGEX_BASE64.test(data)
  ) {
    return { ok: false, pesan: 'Data foto tidak valid.' }
  }

  const buf = Buffer.from(data, 'base64')
  if (buf.length === 0 || buf.length > BATAS.FOTO_MAKS_BYTE) {
    return {
      ok: false,
      pesan: 'Ukuran foto melebihi batas maksimal 512 KB.',
    }
  }

  if (!cekMagicBytesGambar(buf)) {
    return {
      ok: false,
      pesan: 'Berkas foto harus berformat WebP, JPEG, atau PNG asli.',
    }
  }

  try {
    let keluaran = await sharp(buf, {
      limitInputPixels: 4096 * 4096,
      failOn: 'error',
    })
      .rotate()
      .resize(1280, 1280, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 78 })
      .toBuffer()

    if (keluaran.length > TARGET_FOTO_BYTE) {
      keluaran = await sharp(buf, {
        limitInputPixels: 4096 * 4096,
        failOn: 'error',
      })
        .rotate()
        .resize(1280, 1280, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 60 })
        .toBuffer()
    }

    return { ok: true, buffer: keluaran }
  } catch (err) {
    console.error('[kirim-resep] Gagal memproses gambar dengan sharp:', err)
    return {
      ok: false,
      pesan: 'Foto tidak dapat diproses atau rusak. Gunakan foto lain.',
    }
  }
}

async function verifikasiTurnstile(
  secret: string,
  token: string,
  ip: string
): Promise<boolean> {
  const params = new URLSearchParams()
  params.set('secret', secret)
  params.set('response', token)
  if (ip) params.set('remoteip', ip)

  const res = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    }
  )

  if (!res.ok) return false
  const hasil = (await res.json()) as {
    success?: boolean
    action?: string
    'error-codes'?: string[]
  }
  const lolos = hasil.success === true && hasil.action === 'kirim-resep'
  if (!lolos) {
    console.warn(
      '[kirim-resep] Turnstile ditolak:',
      JSON.stringify({
        success: hasil.success,
        action: hasil.action,
        errorCodes: hasil['error-codes'] ?? [],
      })
    )
  }
  return lolos
}

function kunciIp(salt: string, ip: string): string {
  const hash = createHash('sha256').update(`${salt}:${ip}`).digest('hex')
  return `ip/${hash}`
}

function kunciGlobalHariIni(sekarang: number): string {
  const tanggal = new Date(sekarang).toISOString().slice(0, 10)
  return `global/${tanggal}`
}

interface PenyimpanRateLimit {
  get(key: string, options: { type: 'json' }): Promise<unknown>
  setJSON(key: string, value: unknown): Promise<unknown>
}

const memoriRateLimitLokal = new Map<string, unknown>()

function apakahModeDevLokal(): boolean {
  return (
    process.env.KONTRIBUSI_MODE_DEV_LOKAL === '1' &&
    !process.env.NETLIFY &&
    !process.env.AWS_LAMBDA_FUNCTION_NAME
  )
}

function ambilStoreRateLimit(): PenyimpanRateLimit {
  if (apakahModeDevLokal()) {
    return {
      async get(key: string) {
        return memoriRateLimitLokal.get(key) ?? null
      },
      async setJSON(key: string, value: unknown) {
        memoriRateLimitLokal.set(key, value)
      },
    }
  }
  return getStore({ name: 'batas-kontribusi', consistency: 'strong' })
}

async function cekRateLimit(
  salt: string,
  ip: string,
  sekarang: number
): Promise<{ diizinkan: boolean; keyIp: string; keyGlobal: string; riwayatIp: number[]; hitungGlobal: number }> {
  const store = ambilStoreRateLimit()
  const keyIp = kunciIp(salt, ip)
  const keyGlobal = kunciGlobalHariIni(sekarang)

  const [dataIp, dataGlobal] = await Promise.all([
    store.get(keyIp, { type: 'json' }) as Promise<unknown>,
    store.get(keyGlobal, { type: 'json' }) as Promise<unknown>,
  ])

  const batasWaktu = sekarang - JENDELA_IP_MS
  const riwayatIp = Array.isArray(dataIp)
    ? dataIp.filter(
        (t): t is number => typeof t === 'number' && Number.isFinite(t) && t > batasWaktu
      )
    : []

  const hitungGlobal =
    typeof dataGlobal === 'number' && Number.isFinite(dataGlobal) && dataGlobal >= 0
      ? dataGlobal
      : 0

  if (riwayatIp.length >= BATAS_IP_PER_JAM || hitungGlobal >= BATAS_GLOBAL_PER_HARI) {
    return { diizinkan: false, keyIp, keyGlobal, riwayatIp, hitungGlobal }
  }

  return { diizinkan: true, keyIp, keyGlobal, riwayatIp, hitungGlobal }
}

async function catatRateLimit(
  keyIp: string,
  keyGlobal: string,
  riwayatIp: number[],
  hitungGlobal: number,
  sekarang: number
): Promise<void> {
  const store = ambilStoreRateLimit()
  await Promise.all([
    store.setJSON(keyIp, [...riwayatIp, sekarang]),
    store.setJSON(keyGlobal, hitungGlobal + 1),
  ])
}

export default async function handler(
  req: Request,
  context: Context
): Promise<Response> {
  const githubToken = process.env.GITHUB_TOKEN?.trim() ?? ''
  const githubRepo = process.env.GITHUB_REPO?.trim() ?? ''
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim() ?? ''
  const salt = process.env.KONTRIBUSI_SALT?.trim() ?? ''
  const baseBranch = process.env.GITHUB_BASE_BRANCH?.trim() || 'master'

  if (
    !githubToken ||
    !githubRepo ||
    !REGEX_REPO.test(githubRepo) ||
    !salt
  ) {
    return responJson(503, {
      ok: false,
      pesan: 'Layanan kontribusi belum dikonfigurasi oleh pengelola.',
    })
  }

  if (req.method !== 'POST') {
    return responJson(405, {
      ok: false,
      pesan: 'Metode tidak diizinkan.',
    })
  }

  const contentType = req.headers.get('content-type') ?? ''
  const mediaType = contentType.split(';')[0]?.trim().toLowerCase()
  if (mediaType !== 'application/json') {
    return responJson(415, {
      ok: false,
      pesan: 'Tipe konten harus application/json.',
    })
  }

  const originHeader = req.headers.get('origin')
  const originNorm = originHeader ? normalisasiOrigin(originHeader) : null
  const originDiizinkan = kumpulkanOriginDiizinkan()
  if (!originNorm || !originDiizinkan.has(originNorm)) {
    return responJson(403, {
      ok: false,
      pesan: 'Permintaan tidak berasal dari sumber yang diizinkan.',
    })
  }

  const contentLengthHeader = req.headers.get('content-length')
  if (contentLengthHeader) {
    const panjangHeader = Number(contentLengthHeader)
    if (!Number.isFinite(panjangHeader) || panjangHeader > MAKS_BODY_BYTE) {
      return responJson(413, {
        ok: false,
        pesan: 'Ukuran data kiriman terlalu besar.',
      })
    }
  }

  let teksBody: string
  try {
    teksBody = await req.text()
  } catch {
    return responJson(400, {
      ok: false,
      pesan: 'Gagal membaca isi permintaan.',
    })
  }

  if (Buffer.byteLength(teksBody, 'utf8') > MAKS_BODY_BYTE) {
    return responJson(413, {
      ok: false,
      pesan: 'Ukuran data kiriman terlalu besar.',
    })
  }

  let body: unknown
  try {
    body = JSON.parse(teksBody)
  } catch {
    return responJson(400, {
      ok: false,
      pesan: 'Format JSON tidak valid.',
    })
  }

  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return responJson(400, {
      ok: false,
      pesan: 'Format data kiriman tidak valid.',
    })
  }

  const record = body as Record<string, unknown>

  if (typeof record.situsWeb === 'string' && record.situsWeb.trim() !== '') {
    return responJson(200, {
      ok: true,
      pesan: 'Terima kasih! Resep Anda menunggu persetujuan admin.',
    })
  }

  if (
    typeof record.diisiDalamMs !== 'number' ||
    !Number.isFinite(record.diisiDalamMs) ||
    record.diisiDalamMs < WAKTU_ISI_MIN_MS
  ) {
    return responJson(400, {
      ok: false,
      pesan: 'Pengisian formulir terlalu cepat. Mohon periksa kembali resep Anda.',
    })
  }

  const ip = context.ip || 'tidak-diketahui'
  if (turnstileSecret) {
    const tokenTurnstile =
      typeof record.tokenTurnstile === 'string'
        ? record.tokenTurnstile.trim()
        : ''
    if (!tokenTurnstile) {
      return responJson(403, {
        ok: false,
        pesan: 'Verifikasi keamanan belum selesai. Silakan coba lagi.',
      })
    }

    try {
      const lolosCaptcha = await verifikasiTurnstile(
        turnstileSecret,
        tokenTurnstile,
        ip
      )
      if (!lolosCaptcha) {
        return responJson(403, {
          ok: false,
          pesan: 'Verifikasi keamanan gagal atau kedaluwarsa. Silakan ulangi.',
        })
      }
    } catch (err) {
      console.error('[kirim-resep] Gagal menghubungi Turnstile:', err)
      return responJson(503, {
        ok: false,
        pesan: 'Gagal memverifikasi keamanan. Silakan coba beberapa saat lagi.',
      })
    }
  }

  const sekarang = Date.now()
  let infoLimit: Awaited<ReturnType<typeof cekRateLimit>>
  try {
    infoLimit = await cekRateLimit(salt, ip, sekarang)
  } catch (err) {
    console.error('[kirim-resep] Gagal membaca batas kiriman:', err)
    return responJson(503, {
      ok: false,
      pesan: 'Layanan sementara tidak tersedia. Silakan coba lagi nanti.',
    })
  }

  if (!infoLimit.diizinkan) {
    return responJson(429, {
      ok: false,
      pesan: 'Terlalu banyak kiriman dalam waktu singkat. Silakan coba lagi nanti.',
    })
  }

  const aksi = record.aksi === undefined ? 'tambah' : record.aksi
  if (aksi !== 'tambah' && aksi !== 'edit' && aksi !== 'hapus') {
    return responJson(400, {
      ok: false,
      pesan: 'Aksi permintaan tidak dikenal.',
    })
  }

  const konfigGitHub: KonfigGitHub = {
    token: githubToken,
    repo: githubRepo,
    baseBranch,
  }

  let pesanSukses = 'Terima kasih! Resep Anda menunggu persetujuan admin.'

  if (aksi === 'tambah') {
    const hasilValidasi = validasiKontribusi(record)
    if (!hasilValidasi.ok) {
      return responJson(422, {
        ok: false,
        pesan: 'Mohon periksa kembali kolom yang masih kurang tepat.',
        galat: hasilValidasi.galat,
      })
    }

    let fotoWebp: Buffer | null = null
    if (record.foto !== undefined && record.foto !== null) {
      const hasilFoto = await prosesFotoServer(record.foto)
      if (!hasilFoto.ok) {
        return responJson(422, {
          ok: false,
          pesan: hasilFoto.pesan,
          galat: { foto: hasilFoto.pesan },
        })
      }
      fotoWebp = hasilFoto.buffer
    }

    try {
      await cekBatasAntrean(konfigGitHub)
      await buatPrKontribusi(konfigGitHub, hasilValidasi.data, fotoWebp)
    } catch (err) {
      if (err instanceof GalatAntreanPenuh) {
        return responJson(429, {
          ok: false,
          pesan: 'Antrean kontribusi sedang penuh. Silakan coba lagi nanti.',
        })
      }
      if (err instanceof GalatSlugKonflik) {
        return responJson(409, {
          ok: false,
          pesan: 'Resep dengan judul serupa sudah terlalu banyak di antrean. Coba bedakan judulnya.',
        })
      }
      console.error('[kirim-resep] Gagal menyimpan kontribusi ke GitHub:', err)
      return responJson(502, {
        ok: false,
        pesan: 'Terjadi gangguan saat mengirim resep. Silakan coba lagi nanti.',
      })
    }
  } else if (aksi === 'edit') {
    const hasilValidasi = validasiEditKontribusi(record)
    if (!hasilValidasi.ok) {
      return responJson(422, {
        ok: false,
        pesan:
          hasilValidasi.galat.umum ||
          'Mohon periksa kembali kolom yang masih kurang tepat.',
        galat: hasilValidasi.galat,
      })
    }

    let fotoWebp: Buffer | null = null
    if (hasilValidasi.data.modeFoto === 'ganti') {
      if (record.foto === undefined || record.foto === null) {
        return responJson(422, {
          ok: false,
          pesan: 'Unggah foto baru terlebih dahulu untuk mengganti foto.',
          galat: { foto: 'Unggah foto baru terlebih dahulu.' },
        })
      }
      const hasilFoto = await prosesFotoServer(record.foto)
      if (!hasilFoto.ok) {
        return responJson(422, {
          ok: false,
          pesan: hasilFoto.pesan,
          galat: { foto: hasilFoto.pesan },
        })
      }
      fotoWebp = hasilFoto.buffer
    }

    try {
      await cekBatasAntrean(konfigGitHub)
      await buatPrEditKontribusi(konfigGitHub, hasilValidasi.data, fotoWebp)
      pesanSukses =
        'Terima kasih! Usulan perubahan resep menunggu persetujuan admin.'
    } catch (err) {
      if (err instanceof GalatResepTidakDitemukan) {
        return responJson(404, { ok: false, pesan: err.message })
      }
      if (err instanceof GalatResepTerkunci) {
        return responJson(403, { ok: false, pesan: err.message })
      }
      if (err instanceof GalatTidakAdaPerubahan) {
        return responJson(422, {
          ok: false,
          pesan: err.message,
          galat: { umum: err.message },
        })
      }
      if (err instanceof GalatAntreanPenuh) {
        return responJson(429, {
          ok: false,
          pesan: 'Antrean kontribusi sedang penuh. Silakan coba lagi nanti.',
        })
      }
      if (err instanceof GalatSlugKonflik) {
        return responJson(409, {
          ok: false,
          pesan:
            'Usulan edit untuk resep ini sudah terlalu banyak di antrean. Tunggu admin meninjau terlebih dahulu.',
        })
      }
      console.error('[kirim-resep] Gagal membuat PR edit di GitHub:', err)
      return responJson(502, {
        ok: false,
        pesan: 'Terjadi gangguan saat mengirim perubahan resep. Silakan coba lagi nanti.',
      })
    }
  } else {
    const hasilValidasi = validasiHapusKontribusi(record)
    if (!hasilValidasi.ok) {
      return responJson(422, {
        ok: false,
        pesan:
          hasilValidasi.galat.umum ||
          'Mohon periksa kembali kolom yang masih kurang tepat.',
        galat: hasilValidasi.galat,
      })
    }

    try {
      await cekBatasAntrean(konfigGitHub)
      await buatPrHapusKontribusi(konfigGitHub, hasilValidasi.data)
      pesanSukses =
        'Permintaan penghapusan resep telah dikirim dan menunggu persetujuan admin.'
    } catch (err) {
      if (err instanceof GalatResepTidakDitemukan) {
        return responJson(404, { ok: false, pesan: err.message })
      }
      if (err instanceof GalatResepTerkunci) {
        return responJson(403, { ok: false, pesan: err.message })
      }
      if (err instanceof GalatAntreanPenuh) {
        return responJson(429, {
          ok: false,
          pesan: 'Antrean kontribusi sedang penuh. Silakan coba lagi nanti.',
        })
      }
      if (err instanceof GalatSlugKonflik) {
        return responJson(409, {
          ok: false,
          pesan:
            'Permintaan penghapusan untuk resep ini sudah ada di antrean admin.',
        })
      }
      console.error('[kirim-resep] Gagal membuat PR hapus di GitHub:', err)
      return responJson(502, {
        ok: false,
        pesan:
          'Terjadi gangguan saat mengirim permintaan penghapusan. Silakan coba lagi nanti.',
      })
    }
  }

  try {
    await catatRateLimit(
      infoLimit.keyIp,
      infoLimit.keyGlobal,
      infoLimit.riwayatIp,
      infoLimit.hitungGlobal,
      sekarang
    )
  } catch (err) {
    console.error('[kirim-resep] Gagal mencatat rate limit:', err)
  }

  return responJson(201, {
    ok: true,
    pesan: pesanSukses,
  })
}

export const config: Config = {
  path: '/api/kirim-resep',
  method: ['POST'],
}
