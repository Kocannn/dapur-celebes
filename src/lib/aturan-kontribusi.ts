import { KATEGORI, type KategoriResep, type Resep, type Sumber } from '../types/resep'

export const ID_RESEP_BAWAAN: ReadonlySet<string> = new Set([
  'tobaro-dange-sagu',
  'tobaro-dange-ketan-hitam',
  'sup-ubi-khas-palu',
  'bubur-kaili',
  'bolu-paranggi',
  'sarabba',
])

export function bolehDimodifikasiPengunjung(
  resep: Pick<Resep, 'id' | 'kontributor'>
): boolean {
  if (ID_RESEP_BAWAAN.has(resep.id)) return false
  return Boolean(resep.kontributor && resep.kontributor.nama.trim().length > 0)
}

export const BATAS = {
  NAMA_MIN: 2,
  NAMA_MAKS: 60,
  JUDUL_MIN: 3,
  JUDUL_MAKS: 80,
  ASAL_MIN: 2,
  ASAL_MAKS: 60,
  DESKRIPSI_MIN: 20,
  DESKRIPSI_MAKS: 500,
  ALASAN_MIN: 10,
  ALASAN_MAKS: 300,
  ID_MAKS: 80,
  PORSI_MAKS: 40,
  WAKTU_MIN: 1,
  WAKTU_MAKS: 1440,
  BAHAN_MIN: 1,
  BAHAN_MAKS: 40,
  BAHAN_TEKS_MIN: 2,
  BAHAN_TEKS_MAKS: 200,
  LANGKAH_MIN: 1,
  LANGKAH_MAKS: 30,
  LANGKAH_TEKS_MIN: 5,
  LANGKAH_TEKS_MAKS: 800,
  TIPS_MAKS: 10,
  TIPS_TEKS_MAKS: 300,
  SUMBER_MAKS: 5,
  SUMBER_LABEL_MIN: 2,
  SUMBER_LABEL_MAKS: 150,
  SUMBER_URL_MAKS: 500,
  MAKS_ITEM_MENTAH: 100,
  FOTO_MAKS_BYTE: 512 * 1024,
  SLUG_MAKS: 60,
} as const

export interface DataKontribusi {
  nama: string
  judul: string
  asal: string
  kategori: KategoriResep
  deskripsi: string
  waktuMenit: number | null
  porsi: string | null
  bahan: string[]
  langkah: string[]
  tips: string[]
  sumber: Sumber[]
}

export type ModeFotoEdit = 'tetap' | 'ganti' | 'hapus'

export interface DataEditKontribusi extends DataKontribusi {
  id: string
  alasan: string
  modeFoto: ModeFotoEdit
}

export interface DataHapusKontribusi {
  id: string
  nama: string
  alasan: string
}

export type HasilValidasiKontribusi =
  | { ok: true; data: DataKontribusi }
  | { ok: false; galat: Record<string, string> }

export type HasilValidasiEditKontribusi =
  | { ok: true; data: DataEditKontribusi }
  | { ok: false; galat: Record<string, string> }

export type HasilValidasiHapusKontribusi =
  | { ok: true; data: DataHapusKontribusi }
  | { ok: false; galat: Record<string, string> }

// eslint-disable-next-line no-control-regex
const REGEX_KONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
const REGEX_BIDI_ZW = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g
const REGEX_TAUTAN = /(?:https?:\/\/|\bwww\.)/i
const REGEX_SLUG = /^[a-z0-9-]+$/

function adalahObjekBiasa(nilai: unknown): nilai is Record<string, unknown> {
  return typeof nilai === 'object' && nilai !== null && !Array.isArray(nilai)
}

function mengandungTautan(teks: string): boolean {
  return REGEX_TAUTAN.test(teks)
}

export function bersihkanTeks(nilai: unknown, multibaris = false): string {
  if (typeof nilai !== 'string') return ''
  const bersih = nilai
    .normalize('NFC')
    .replace(REGEX_KONTROL, '')
    .replace(REGEX_BIDI_ZW, '')

  if (multibaris) {
    return bersih
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map((baris) => baris.replace(/[ \t]+/g, ' ').trim())
      .join('\n')
      .trim()
  }

  return bersih.replace(/\s+/g, ' ').trim()
}

export function buatSlug(judul: string): string {
  const dasar = bersihkanTeks(judul)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, BATAS.SLUG_MAKS)
    .replace(/-+$/g, '')

  if (!dasar || !REGEX_SLUG.test(dasar)) {
    return 'resep'
  }
  return dasar
}

function validasiUrlHttps(urlMentah: string): boolean {
  if (urlMentah.length > BATAS.SUMBER_URL_MAKS) return false
  try {
    const parsed = new URL(urlMentah)
    if (parsed.protocol !== 'https:') return false
    if (parsed.username !== '' || parsed.password !== '') return false
    return true
  } catch {
    return false
  }
}

export function validasiKontribusi(input: unknown): HasilValidasiKontribusi {
  if (!adalahObjekBiasa(input)) {
    return {
      ok: false,
      galat: { umum: 'Format data kiriman tidak valid.' },
    }
  }

  const galat: Record<string, string> = {}

  const nama = typeof input.nama === 'string' ? bersihkanTeks(input.nama) : ''
  if (nama.length < BATAS.NAMA_MIN || nama.length > BATAS.NAMA_MAKS) {
    galat.nama = `Nama kontributor wajib ${BATAS.NAMA_MIN}–${BATAS.NAMA_MAKS} karakter.`
  } else if (mengandungTautan(nama)) {
    galat.nama = 'Nama kontributor tidak boleh mengandung tautan.'
  }

  const judul = typeof input.judul === 'string' ? bersihkanTeks(input.judul) : ''
  if (judul.length < BATAS.JUDUL_MIN || judul.length > BATAS.JUDUL_MAKS) {
    galat.judul = `Judul resep wajib ${BATAS.JUDUL_MIN}–${BATAS.JUDUL_MAKS} karakter.`
  } else if (mengandungTautan(judul)) {
    galat.judul = 'Judul resep tidak boleh mengandung tautan.'
  }

  const asal = typeof input.asal === 'string' ? bersihkanTeks(input.asal) : ''
  if (asal.length < BATAS.ASAL_MIN || asal.length > BATAS.ASAL_MAKS) {
    galat.asal = `Asal daerah wajib ${BATAS.ASAL_MIN}–${BATAS.ASAL_MAKS} karakter.`
  } else if (mengandungTautan(asal)) {
    galat.asal = 'Asal daerah tidak boleh mengandung tautan.'
  }

  const kategoriMentah =
    typeof input.kategori === 'string' ? bersihkanTeks(input.kategori) : ''
  const kategoriValid = (KATEGORI as readonly string[]).includes(kategoriMentah)
  if (!kategoriValid) {
    galat.kategori = 'Pilih salah satu kategori resep yang tersedia.'
  }

  const deskripsi =
    typeof input.deskripsi === 'string' ? bersihkanTeks(input.deskripsi) : ''
  if (
    deskripsi.length < BATAS.DESKRIPSI_MIN ||
    deskripsi.length > BATAS.DESKRIPSI_MAKS
  ) {
    galat.deskripsi = `Deskripsi wajib ${BATAS.DESKRIPSI_MIN}–${BATAS.DESKRIPSI_MAKS} karakter.`
  } else if (mengandungTautan(deskripsi)) {
    galat.deskripsi = 'Deskripsi tidak boleh mengandung tautan.'
  }

  let waktuMenit: number | null = null
  if (
    input.waktuMenit !== null &&
    input.waktuMenit !== undefined &&
    input.waktuMenit !== ''
  ) {
    if (
      typeof input.waktuMenit !== 'number' ||
      !Number.isInteger(input.waktuMenit) ||
      input.waktuMenit < BATAS.WAKTU_MIN ||
      input.waktuMenit > BATAS.WAKTU_MAKS
    ) {
      galat.waktuMenit = `Waktu masak harus bilangan bulat ${BATAS.WAKTU_MIN}–${BATAS.WAKTU_MAKS} menit.`
    } else {
      waktuMenit = input.waktuMenit
    }
  }

  let porsi: string | null = null
  if (input.porsi !== null && input.porsi !== undefined && input.porsi !== '') {
    if (typeof input.porsi !== 'string') {
      galat.porsi = 'Porsi harus berupa teks.'
    } else {
      const porsiBersih = bersihkanTeks(input.porsi)
      if (porsiBersih.length > BATAS.PORSI_MAKS) {
        galat.porsi = `Porsi maksimal ${BATAS.PORSI_MAKS} karakter.`
      } else if (porsiBersih.length > 0 && mengandungTautan(porsiBersih)) {
        galat.porsi = 'Porsi tidak boleh mengandung tautan.'
      } else if (porsiBersih.length > 0) {
        porsi = porsiBersih
      }
    }
  }

  const bahan: string[] = []
  if (!Array.isArray(input.bahan)) {
    galat.bahan = 'Daftar bahan harus berupa daftar baris.'
  } else if (input.bahan.length > BATAS.MAKS_ITEM_MENTAH) {
    galat.bahan = `Terlalu banyak baris bahan (maksimal ${BATAS.MAKS_ITEM_MENTAH}).`
  } else {
    for (const item of input.bahan) {
      if (typeof item !== 'string') {
        galat.bahan = 'Setiap bahan harus berupa teks.'
        break
      }
      const bersih = bersihkanTeks(item)
      if (bersih.length === 0) continue
      if (
        bersih.length < BATAS.BAHAN_TEKS_MIN ||
        bersih.length > BATAS.BAHAN_TEKS_MAKS
      ) {
        galat.bahan = `Setiap bahan wajib ${BATAS.BAHAN_TEKS_MIN}–${BATAS.BAHAN_TEKS_MAKS} karakter.`
        break
      }
      if (mengandungTautan(bersih)) {
        galat.bahan = 'Daftar bahan tidak boleh mengandung tautan.'
        break
      }
      bahan.push(bersih)
    }
    if (
      !galat.bahan &&
      (bahan.length < BATAS.BAHAN_MIN || bahan.length > BATAS.BAHAN_MAKS)
    ) {
      galat.bahan = `Jumlah bahan wajib ${BATAS.BAHAN_MIN}–${BATAS.BAHAN_MAKS} item.`
    }
  }

  const langkah: string[] = []
  if (!Array.isArray(input.langkah)) {
    galat.langkah = 'Daftar langkah harus berupa daftar baris.'
  } else if (input.langkah.length > BATAS.MAKS_ITEM_MENTAH) {
    galat.langkah = `Terlalu banyak baris langkah (maksimal ${BATAS.MAKS_ITEM_MENTAH}).`
  } else {
    for (const item of input.langkah) {
      if (typeof item !== 'string') {
        galat.langkah = 'Setiap langkah harus berupa teks.'
        break
      }
      const bersih = bersihkanTeks(item)
      if (bersih.length === 0) continue
      if (
        bersih.length < BATAS.LANGKAH_TEKS_MIN ||
        bersih.length > BATAS.LANGKAH_TEKS_MAKS
      ) {
        galat.langkah = `Setiap langkah wajib ${BATAS.LANGKAH_TEKS_MIN}–${BATAS.LANGKAH_TEKS_MAKS} karakter.`
        break
      }
      if (mengandungTautan(bersih)) {
        galat.langkah = 'Langkah pembuatan tidak boleh mengandung tautan.'
        break
      }
      langkah.push(bersih)
    }
    if (
      !galat.langkah &&
      (langkah.length < BATAS.LANGKAH_MIN || langkah.length > BATAS.LANGKAH_MAKS)
    ) {
      galat.langkah = `Jumlah langkah wajib ${BATAS.LANGKAH_MIN}–${BATAS.LANGKAH_MAKS} item.`
    }
  }

  const tips: string[] = []
  if (input.tips !== undefined && input.tips !== null) {
    if (!Array.isArray(input.tips)) {
      galat.tips = 'Daftar tips harus berupa daftar baris.'
    } else if (input.tips.length > BATAS.MAKS_ITEM_MENTAH) {
      galat.tips = `Terlalu banyak baris tips (maksimal ${BATAS.MAKS_ITEM_MENTAH}).`
    } else {
      for (const item of input.tips) {
        if (typeof item !== 'string') {
          galat.tips = 'Setiap tips harus berupa teks.'
          break
        }
        const bersih = bersihkanTeks(item)
        if (bersih.length === 0) continue
        if (bersih.length > BATAS.TIPS_TEKS_MAKS) {
          galat.tips = `Setiap tips maksimal ${BATAS.TIPS_TEKS_MAKS} karakter.`
          break
        }
        if (mengandungTautan(bersih)) {
          galat.tips = 'Tips tidak boleh mengandung tautan.'
          break
        }
        tips.push(bersih)
      }
      if (!galat.tips && tips.length > BATAS.TIPS_MAKS) {
        galat.tips = `Maksimal ${BATAS.TIPS_MAKS} tips.`
      }
    }
  }

  const sumber: Sumber[] = []
  if (input.sumber !== undefined && input.sumber !== null) {
    if (!Array.isArray(input.sumber)) {
      galat.sumber = 'Daftar sumber harus berupa array.'
    } else if (input.sumber.length > BATAS.MAKS_ITEM_MENTAH) {
      galat.sumber = `Terlalu banyak entri sumber (maksimal ${BATAS.MAKS_ITEM_MENTAH}).`
    } else {
      for (const item of input.sumber) {
        if (!adalahObjekBiasa(item)) {
          galat.sumber = 'Format entri sumber tidak valid.'
          break
        }
        const label =
          typeof item.label === 'string' ? bersihkanTeks(item.label) : ''
        const url = typeof item.url === 'string' ? bersihkanTeks(item.url) : ''
        if (label.length === 0 && url.length === 0) continue
        if (
          label.length < BATAS.SUMBER_LABEL_MIN ||
          label.length > BATAS.SUMBER_LABEL_MAKS
        ) {
          galat.sumber = `Label sumber wajib ${BATAS.SUMBER_LABEL_MIN}–${BATAS.SUMBER_LABEL_MAKS} karakter.`
          break
        }
        if (url.length > 0 && !validasiUrlHttps(url)) {
          galat.sumber = `URL sumber harus valid dengan awalan https:// (maksimal ${BATAS.SUMBER_URL_MAKS} karakter) dan tanpa kredensial.`
          break
        }
        sumber.push({ label, url })
      }
      if (!galat.sumber && sumber.length > BATAS.SUMBER_MAKS) {
        galat.sumber = `Maksimal ${BATAS.SUMBER_MAKS} sumber referensi.`
      }
    }
  }

  if (input.persetujuan !== true) {
    galat.persetujuan =
      'Anda harus menyetujui publikasi resep sebelum mengirim.'
  }

  if (Object.keys(galat).length > 0) {
    return { ok: false, galat }
  }

  return {
    ok: true,
    data: {
      nama,
      judul,
      asal,
      kategori: kategoriMentah as KategoriResep,
      deskripsi,
      waktuMenit,
      porsi,
      bahan,
      langkah,
      tips,
      sumber,
    },
  }
}

function validasiIdTarget(
  nilai: unknown,
  pesanTerkunci: string
): { ok: true; id: string } | { ok: false; pesan: string } {
  const id = typeof nilai === 'string' ? bersihkanTeks(nilai) : ''
  if (!id || id.length > BATAS.ID_MAKS || !REGEX_SLUG.test(id)) {
    return { ok: false, pesan: 'ID resep tidak valid.' }
  }
  if (ID_RESEP_BAWAAN.has(id)) {
    return { ok: false, pesan: pesanTerkunci }
  }
  return { ok: true, id }
}

const MODE_FOTO_VALID: readonly ModeFotoEdit[] = ['tetap', 'ganti', 'hapus']

export function validasiEditKontribusi(
  input: unknown
): HasilValidasiEditKontribusi {
  if (!adalahObjekBiasa(input)) {
    return {
      ok: false,
      galat: { umum: 'Format data kiriman tidak valid.' },
    }
  }

  const galat: Record<string, string> = {}

  const cekId = validasiIdTarget(
    input.id,
    'Resep bawaan ebook dikunci dan tidak dapat diubah.'
  )
  if (!cekId.ok) {
    galat.umum = cekId.pesan
  }

  const alasan =
    typeof input.alasan === 'string' ? bersihkanTeks(input.alasan) : ''
  if (alasan.length < BATAS.ALASAN_MIN || alasan.length > BATAS.ALASAN_MAKS) {
    galat.alasan = `Alasan perubahan wajib ${BATAS.ALASAN_MIN}–${BATAS.ALASAN_MAKS} karakter.`
  } else if (mengandungTautan(alasan)) {
    galat.alasan = 'Alasan perubahan tidak boleh mengandung tautan.'
  }

  let modeFoto: ModeFotoEdit = 'tetap'
  if (input.modeFoto !== undefined && input.modeFoto !== null) {
    if (
      typeof input.modeFoto !== 'string' ||
      !(MODE_FOTO_VALID as readonly string[]).includes(input.modeFoto)
    ) {
      galat.foto = 'Mode pengelolaan foto tidak valid.'
    } else {
      modeFoto = input.modeFoto as ModeFotoEdit
    }
  }

  const hasilResep = validasiKontribusi(input)
  if (!hasilResep.ok) {
    Object.assign(galat, hasilResep.galat)
  }

  if (Object.keys(galat).length > 0 || !hasilResep.ok || !cekId.ok) {
    return { ok: false, galat }
  }

  return {
    ok: true,
    data: {
      ...hasilResep.data,
      id: cekId.id,
      alasan,
      modeFoto,
    },
  }
}

export function validasiHapusKontribusi(
  input: unknown
): HasilValidasiHapusKontribusi {
  if (!adalahObjekBiasa(input)) {
    return {
      ok: false,
      galat: { umum: 'Format data kiriman tidak valid.' },
    }
  }

  const galat: Record<string, string> = {}

  const cekId = validasiIdTarget(
    input.id,
    'Resep bawaan ebook dikunci dan tidak dapat dihapus.'
  )
  if (!cekId.ok) {
    galat.umum = cekId.pesan
  }

  const nama = typeof input.nama === 'string' ? bersihkanTeks(input.nama) : ''
  if (nama.length < BATAS.NAMA_MIN || nama.length > BATAS.NAMA_MAKS) {
    galat.nama = `Nama pengaju wajib ${BATAS.NAMA_MIN}–${BATAS.NAMA_MAKS} karakter.`
  } else if (mengandungTautan(nama)) {
    galat.nama = 'Nama pengaju tidak boleh mengandung tautan.'
  }

  const alasan =
    typeof input.alasan === 'string' ? bersihkanTeks(input.alasan) : ''
  if (alasan.length < BATAS.ALASAN_MIN || alasan.length > BATAS.ALASAN_MAKS) {
    galat.alasan = `Alasan penghapusan wajib ${BATAS.ALASAN_MIN}–${BATAS.ALASAN_MAKS} karakter.`
  } else if (mengandungTautan(alasan)) {
    galat.alasan = 'Alasan penghapusan tidak boleh mengandung tautan.'
  }

  if (input.persetujuan !== true) {
    galat.persetujuan =
      'Anda harus menyetujui konfirmasi pengajuan penghapusan.'
  }

  if (Object.keys(galat).length > 0 || !cekId.ok) {
    return { ok: false, galat }
  }

  return {
    ok: true,
    data: {
      id: cekId.id,
      nama,
      alasan,
    },
  }
}
