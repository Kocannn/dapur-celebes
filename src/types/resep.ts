export type StatusKonten = 'siap' | 'perlu-konfirmasi' | 'belum-lengkap'

export const KATEGORI = [
  'Kudapan Panggang',
  'Makanan Berkuah',
  'Bubur Tradisional',
  'Kue Tradisional',
  'Minuman Hangat',
] as const

export type KategoriResep = (typeof KATEGORI)[number]

export interface Sumber {
  label: string
  url: string
}

export interface Kontributor {
  nama: string
}

export interface Resep {
  id: string
  judul: string
  asal: string
  kategori: KategoriResep
  deskripsi: string
  gambar: string | null
  waktuMenit: number | null
  porsi: string | null
  bahan: string[]
  langkah: string[]
  tips: string[]
  sumber: Sumber[]
  statusKonten: StatusKonten
  kontributor?: Kontributor
}

export interface HampersVarian {
  nama: string
  gambar: string
}

export interface IsiHampers {
  ringkasan: string
  cookies: {
    judul: string
    pilihan: string[]
    gambar: string
    catatanGambar?: string
  }
  gulaSemut: {
    judul: string
    varian: HampersVarian[]
  }
}

export interface SiteData {
  judul: string
  subjudul: string
  namaProyek: string
  deskripsiSitus: string
  gambarSampul: string | null
  tentang: {
    cerita: string[]
    bagea: string
    gulaSemut: string
    alasanEbook: string
    isiHampers: IsiHampers
    caraPesan: string
    terimaKasih: string
  }
  kontak: {
    whatsapp: string
    instagram: string
  }
  kredit: string
}
