import {
  KATEGORI,
  type KategoriResep,
  type Resep,
  type SiteData,
  type StatusKonten,
  type Sumber,
} from '@/types/resep'

const STATUS_VALID: readonly StatusKonten[] = [
  'siap',
  'perlu-konfirmasi',
  'belum-lengkap',
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isSumberArray(value: unknown): value is Sumber[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        isRecord(item) &&
        typeof item.label === 'string' &&
        typeof item.url === 'string'
    )
  )
}

function isKategori(value: unknown): value is KategoriResep {
  return (
    typeof value === 'string' &&
    (KATEGORI as readonly string[]).includes(value)
  )
}

function isStatusKonten(value: unknown): value is StatusKonten {
  return (
    typeof value === 'string' &&
    (STATUS_VALID as readonly string[]).includes(value)
  )
}

export function isResep(value: unknown): value is Resep {
  if (!isRecord(value)) return false
  if (typeof value.id !== 'string' || value.id.length === 0) return false
  if (typeof value.judul !== 'string' || value.judul.length === 0) return false
  if (typeof value.asal !== 'string' || value.asal.length === 0) return false
  if (!isKategori(value.kategori)) return false
  if (typeof value.deskripsi !== 'string') return false
  if (value.gambar !== null && typeof value.gambar !== 'string') return false
  if (
    value.waktuMenit !== null &&
    (typeof value.waktuMenit !== 'number' || Number.isNaN(value.waktuMenit))
  ) {
    return false
  }
  if (value.porsi !== null && typeof value.porsi !== 'string') return false
  if (!isStringArray(value.bahan)) return false
  if (!isStringArray(value.langkah)) return false
  if (!isStringArray(value.tips)) return false
  if (!isSumberArray(value.sumber)) return false
  if (!isStatusKonten(value.statusKonten)) return false
  if (value.kontributor !== undefined) {
    if (
      !isRecord(value.kontributor) ||
      typeof value.kontributor.nama !== 'string' ||
      value.kontributor.nama.trim().length === 0
    ) {
      return false
    }
  }
  return true
}

export function isSiteData(value: unknown): value is SiteData {
  if (!isRecord(value)) return false
  if (typeof value.judul !== 'string' || value.judul.length === 0) return false
  if (typeof value.subjudul !== 'string') return false
  if (typeof value.namaProyek !== 'string' || value.namaProyek.length === 0) {
    return false
  }
  if (typeof value.deskripsiSitus !== 'string') return false
  if (value.gambarSampul !== null && typeof value.gambarSampul !== 'string') {
    return false
  }
  if (!isRecord(value.tentang)) return false
  if (!isStringArray(value.tentang.cerita)) return false
  if (typeof value.tentang.bagea !== 'string') return false
  if (typeof value.tentang.gulaSemut !== 'string') return false
  if (typeof value.tentang.alasanEbook !== 'string') return false
  if (typeof value.tentang.caraPesan !== 'string') return false
  if (typeof value.tentang.terimaKasih !== 'string') return false
  if (!isRecord(value.tentang.isiHampers)) return false

  const isiHampers = value.tentang.isiHampers
  if (typeof isiHampers.ringkasan !== 'string') return false
  if (!isRecord(isiHampers.cookies)) return false

  const cookies = isiHampers.cookies
  if (typeof cookies.judul !== 'string' || cookies.judul.length === 0) {
    return false
  }
  if (!isStringArray(cookies.pilihan)) return false
  if (typeof cookies.gambar !== 'string' || cookies.gambar.length === 0) {
    return false
  }
  if (
    cookies.catatanGambar !== undefined &&
    typeof cookies.catatanGambar !== 'string'
  ) {
    return false
  }
  if (!isRecord(isiHampers.gulaSemut)) return false

  const gulaSemut = isiHampers.gulaSemut
  if (typeof gulaSemut.judul !== 'string' || gulaSemut.judul.length === 0) {
    return false
  }
  if (!Array.isArray(gulaSemut.varian) || gulaSemut.varian.length === 0) {
    return false
  }
  if (
    !gulaSemut.varian.every(
      (item) =>
        isRecord(item) &&
        typeof item.nama === 'string' &&
        item.nama.length > 0 &&
        typeof item.gambar === 'string' &&
        item.gambar.length > 0
    )
  ) {
    return false
  }
  if (!isRecord(value.kontak)) return false
  if (typeof value.kontak.whatsapp !== 'string') return false
  if (typeof value.kontak.instagram !== 'string') return false
  if (typeof value.kredit !== 'string') return false
  return true
}

export function resepTerbit(daftar: readonly Resep[]): Resep[] {
  return daftar.filter((item) => item.statusKonten !== 'belum-lengkap')
}

export function bersihkanChecklistUsang(daftar: readonly Resep[]): void {
  try {
    const idValid = new Set(resepTerbit(daftar).map((item) => item.id))
    const prefix = 'bahan-checked:'
    const kunciDihapus: string[] = []
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const kunci = window.localStorage.key(i)
      if (kunci && kunci.startsWith(prefix)) {
        const id = kunci.slice(prefix.length)
        if (!idValid.has(id)) {
          kunciDihapus.push(kunci)
        }
      }
    }
    for (const kunci of kunciDihapus) {
      window.localStorage.removeItem(kunci)
    }
  } catch {
    // Abaikan bila localStorage tidak tersedia
  }
}

export async function muatData(): Promise<{ resep: Resep[]; site: SiteData }> {
  const [resResep, resSite] = await Promise.all([
    fetch('/recipes.json'),
    fetch('/site.json'),
  ])

  if (!resResep.ok) {
    throw new Error(
      `Gagal memuat data resep (status ${resResep.status}). Silakan coba lagi.`
    )
  }
  if (!resSite.ok) {
    throw new Error(
      `Gagal memuat informasi situs (status ${resSite.status}). Silakan coba lagi.`
    )
  }

  let dataResep: unknown
  let dataSite: unknown
  try {
    dataResep = await resResep.json()
  } catch {
    throw new Error('Berkas recipes.json tidak berformat JSON yang valid.')
  }
  try {
    dataSite = await resSite.json()
  } catch {
    throw new Error('Berkas site.json tidak berformat JSON yang valid.')
  }

  if (!Array.isArray(dataResep)) {
    throw new Error('Format recipes.json harus berupa daftar (array) resep.')
  }

  for (let i = 0; i < dataResep.length; i += 1) {
    const item = dataResep[i]
    if (!isResep(item)) {
      const idLabel =
        isRecord(item) && typeof item.id === 'string'
          ? item.id
          : `urutan ke-${i + 1}`
      throw new Error(
        `Struktur data resep tidak sesuai skema pada entri "${idLabel}".`
      )
    }
  }

  if (!isSiteData(dataSite)) {
    throw new Error('Struktur data site.json tidak sesuai skema situs.')
  }

  return {
    resep: dataResep as Resep[],
    site: dataSite,
  }
}
