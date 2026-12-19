import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const KATEGORI_VALID = new Set([
  'Kudapan Panggang',
  'Makanan Berkuah',
  'Bubur Tradisional',
  'Kue Tradisional',
  'Minuman Hangat',
])

const STATUS_VALID = new Set(['siap', 'perlu-konfirmasi', 'belum-lengkap'])

const JUMLAH_KANONIK = {
  'tobaro-dange-sagu': { bahan: 4, langkah: 6 },
  'tobaro-dange-ketan-hitam': { bahan: 6, langkah: 5 },
  'sup-ubi-khas-palu': { bahan: 22, langkah: 7 },
  'bubur-kaili': { bahan: 11, langkah: 7 },
  'bolu-paranggi': { bahan: 9, langkah: 10 },
  sarabba: { bahan: 9, langkah: 10 },
}

const SLUG_REGEX = /^[a-z0-9-]+$/
const WA_REGEX = /^\d{8,15}$/

const errors = []
const warnings = []

function bacaJson(relPath) {
  const fullPath = resolve(process.cwd(), relPath)
  try {
    const raw = readFileSync(fullPath, 'utf8')
    return JSON.parse(raw)
  } catch (err) {
    errors.push(`Gagal membaca atau mem-parse ${relPath}: ${err.message}`)
    return null
  }
}

function isObj(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

const recipes = bacaJson('public/recipes.json')
const site = bacaJson('public/site.json')

if (recipes !== null) {
  if (!Array.isArray(recipes)) {
    errors.push('public/recipes.json harus berupa array.')
  } else {
    const idSet = new Set()
    let supUbiDitemukan = false

    recipes.forEach((resep, idx) => {
      const label =
        resep && typeof resep.id === 'string' && resep.id
          ? resep.id
          : `indeks ${idx}`

      if (!resep || typeof resep !== 'object' || Array.isArray(resep)) {
        errors.push(`Entri ${label}: harus berupa objek.`)
        return
      }

      if (typeof resep.id !== 'string' || !SLUG_REGEX.test(resep.id)) {
        errors.push(
          `Entri ${label}: field "id" wajib string slug huruf kecil (a-z, 0-9, -).`
        )
      } else if (idSet.has(resep.id)) {
        errors.push(`Entri ${label}: id duplikat "${resep.id}".`)
      } else {
        idSet.add(resep.id)
      }

      if (typeof resep.judul !== 'string' || resep.judul.trim() === '') {
        errors.push(`Entri ${label}: field "judul" wajib diisi.`)
      }
      if (typeof resep.asal !== 'string' || resep.asal.trim() === '') {
        errors.push(`Entri ${label}: field "asal" wajib diisi.`)
      }
      if (!KATEGORI_VALID.has(resep.kategori)) {
        errors.push(
          `Entri ${label}: kategori "${resep.kategori}" tidak ada di taksonomi Bab 7.1.`
        )
      }
      if (typeof resep.deskripsi !== 'string') {
        errors.push(`Entri ${label}: field "deskripsi" wajib string.`)
      }
      if (resep.gambar !== null) {
        if (typeof resep.gambar !== 'string') {
          errors.push(`Entri ${label}: field "gambar" harus string atau null.`)
        } else if (!resep.gambar.startsWith('/')) {
          errors.push(
            `Entri ${label}: field "gambar" harus berupa path lokal diawali "/".`
          )
        }
      }
      if (
        resep.waktuMenit !== null &&
        (typeof resep.waktuMenit !== 'number' || Number.isNaN(resep.waktuMenit))
      ) {
        errors.push(
          `Entri ${label}: field "waktuMenit" harus angka atau null.`
        )
      }
      if (resep.porsi !== null && typeof resep.porsi !== 'string') {
        errors.push(`Entri ${label}: field "porsi" harus string atau null.`)
      }
      if (
        !Array.isArray(resep.bahan) ||
        !resep.bahan.every((b) => typeof b === 'string' && b.trim() !== '')
      ) {
        errors.push(
          `Entri ${label}: field "bahan" harus berupa array of string tidak kosong.`
        )
      }
      if (
        !Array.isArray(resep.langkah) ||
        !resep.langkah.every((l) => typeof l === 'string' && l.trim() !== '')
      ) {
        errors.push(
          `Entri ${label}: field "langkah" harus berupa array of string tidak kosong.`
        )
      }
      if (
        !Array.isArray(resep.tips) ||
        !resep.tips.every((t) => typeof t === 'string')
      ) {
        errors.push(`Entri ${label}: field "tips" harus berupa array of string.`)
      }
      if (
        !Array.isArray(resep.sumber) ||
        !resep.sumber.every(
          (s) =>
            s &&
            typeof s === 'object' &&
            typeof s.label === 'string' &&
            typeof s.url === 'string' &&
            (s.url === '' || /^https?:\/\//i.test(s.url))
        )
      ) {
        errors.push(
          `Entri ${label}: field "sumber" harus array of { label, url } dengan url kosong atau diawali http(s)://.`
        )
      }
      if (resep.kontributor !== undefined) {
        if (
          !resep.kontributor ||
          typeof resep.kontributor !== 'object' ||
          Array.isArray(resep.kontributor) ||
          typeof resep.kontributor.nama !== 'string' ||
          resep.kontributor.nama.trim() === ''
        ) {
          errors.push(
            `Entri ${label}: field "kontributor" harus objek { nama } dengan nama tidak kosong.`
          )
        }
      }
      if (!STATUS_VALID.has(resep.statusKonten)) {
        errors.push(
          `Entri ${label}: statusKonten "${resep.statusKonten}" tidak valid.`
        )
      }

      if (
        resep.statusKonten === 'siap' ||
        resep.statusKonten === 'perlu-konfirmasi'
      ) {
        if (!Array.isArray(resep.bahan) || resep.bahan.length === 0) {
          errors.push(
            `Entri ${label}: bahan tidak boleh kosong untuk status "${resep.statusKonten}".`
          )
        }
        if (!Array.isArray(resep.langkah) || resep.langkah.length === 0) {
          errors.push(
            `Entri ${label}: langkah tidak boleh kosong untuk status "${resep.statusKonten}".`
          )
        }
      }

      if (resep.statusKonten === 'perlu-konfirmasi') {
        warnings.push(
          `PERINGATAN [${label}]: statusKonten masih "perlu-konfirmasi" (teks langkah sementara — ganti dari Resep Seed.docx lalu ubah ke "siap").`
        )
      }

      if (resep.id === 'sup-ubi-khas-palu') {
        supUbiDitemukan = true
      }

      const kanonik = JUMLAH_KANONIK[resep.id]
      if (kanonik && Array.isArray(resep.bahan) && Array.isArray(resep.langkah)) {
        if (resep.bahan.length !== kanonik.bahan) {
          errors.push(
            `Entri ${label}: jumlah bahan ${resep.bahan.length}, seharusnya ${kanonik.bahan} sesuai tabel kanonik Bab 7.`
          )
        }
        if (resep.langkah.length !== kanonik.langkah) {
          errors.push(
            `Entri ${label}: jumlah langkah ${resep.langkah.length}, seharusnya ${kanonik.langkah} sesuai tabel kanonik Bab 7.`
          )
        }
      }
    })

    if (!supUbiDitemukan) {
      errors.push(
        'Entri "sup-ubi-khas-palu" wajib tercatat di public/recipes.json.'
      )
    }
  }
}

if (site !== null) {
  if (!site || typeof site !== 'object' || Array.isArray(site)) {
    errors.push('public/site.json harus berupa objek.')
  } else {
    if (typeof site.judul !== 'string' || site.judul.trim() === '') {
      errors.push('site.json: field "judul" wajib diisi.')
    }
    if (typeof site.namaProyek !== 'string' || site.namaProyek.trim() === '') {
      errors.push('site.json: field "namaProyek" wajib diisi.')
    }
    if (!isObj(site.tentang)) {
      errors.push('site.json: objek "tentang" wajib ada.')
    } else {
      const isi = site.tentang.isiHampers
      if (!isObj(isi)) {
        errors.push('site.json: tentang.isiHampers wajib ada.')
      } else {
        if (typeof isi.ringkasan !== 'string' || isi.ringkasan.trim() === '') {
          errors.push('site.json: tentang.isiHampers.ringkasan wajib diisi.')
        }

        const cookies = isi.cookies
        if (!isObj(cookies)) {
          errors.push('site.json: tentang.isiHampers.cookies wajib ada.')
        } else {
          if (
            typeof cookies.judul !== 'string' ||
            cookies.judul.trim() === ''
          ) {
            errors.push(
              'site.json: tentang.isiHampers.cookies.judul wajib diisi.'
            )
          }
          if (
            !Array.isArray(cookies.pilihan) ||
            !cookies.pilihan.every(
              (pilihan) => typeof pilihan === 'string' && pilihan.trim() !== ''
            )
          ) {
            errors.push(
              'site.json: tentang.isiHampers.cookies.pilihan harus array of string tidak kosong.'
            )
          }
          if (
            typeof cookies.gambar !== 'string' ||
            cookies.gambar.trim() === ''
          ) {
            errors.push(
              'site.json: tentang.isiHampers.cookies.gambar wajib diisi.'
            )
          }
          if (
            cookies.catatanGambar !== undefined &&
            typeof cookies.catatanGambar !== 'string'
          ) {
            errors.push(
              'site.json: tentang.isiHampers.cookies.catatanGambar harus string bila diisi.'
            )
          }
        }

        const gulaSemut = isi.gulaSemut
        if (!isObj(gulaSemut)) {
          errors.push('site.json: tentang.isiHampers.gulaSemut wajib ada.')
        } else {
          if (
            typeof gulaSemut.judul !== 'string' ||
            gulaSemut.judul.trim() === ''
          ) {
            errors.push(
              'site.json: tentang.isiHampers.gulaSemut.judul wajib diisi.'
            )
          }
          if (
            !Array.isArray(gulaSemut.varian) ||
            gulaSemut.varian.length === 0 ||
            !gulaSemut.varian.every(
              (varian) =>
                isObj(varian) &&
                typeof varian.nama === 'string' &&
                varian.nama.trim() !== '' &&
                typeof varian.gambar === 'string' &&
                varian.gambar.trim() !== ''
            )
          ) {
            errors.push(
              'site.json: tentang.isiHampers.gulaSemut.varian harus array of { nama, gambar }.'
            )
          }
        }
      }
    }
    if (!site.kontak || typeof site.kontak !== 'object') {
      errors.push('site.json: objek "kontak" wajib ada.')
    } else if (
      typeof site.kontak.whatsapp !== 'string' ||
      (site.kontak.whatsapp !== '' && !WA_REGEX.test(site.kontak.whatsapp))
    ) {
      errors.push(
        'site.json: kontak.whatsapp harus kosong atau angka internasional tanpa "+" (8–15 digit, mis. 6281234567890).'
      )
    }
  }
}

for (const w of warnings) {
  console.warn(w)
}

if (errors.length > 0) {
  console.error('\nValidasi data GAGAL:')
  for (const e of errors) {
    console.error(`  - ${e}`)
  }
  process.exit(1)
}

console.log(
  `\nValidasi data LULUS (${recipes.length} entri resep, ${warnings.length} peringatan).`
)
