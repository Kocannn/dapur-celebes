import { BATAS } from './aturan-kontribusi'

const TIPE_DITERIMA = new Set(['image/jpeg', 'image/png', 'image/webp'])
const UKURAN_MENTAH_MAKS = 10 * 1024 * 1024
const TARGET_BYTE = 300 * 1024
const KUALITAS_AWAL = 0.82
const KUALITAS_LANGKAH = 0.07
const KUALITAS_MIN = 0.5

export interface HasilKompresFoto {
  data: string
  tipe: 'image/webp' | 'image/jpeg'
  ukuran: number
  urlPratinjau: string
}

function gambarKeCanvas(
  bitmap: ImageBitmap,
  sisiMaks: number
): HTMLCanvasElement {
  const skala = Math.min(1, sisiMaks / Math.max(bitmap.width, bitmap.height))
  const lebar = Math.max(1, Math.round(bitmap.width * skala))
  const tinggi = Math.max(1, Math.round(bitmap.height * skala))
  const canvas = document.createElement('canvas')
  canvas.width = lebar
  canvas.height = tinggi
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Browser tidak mendukung pemrosesan gambar.')
  }
  ctx.drawImage(bitmap, 0, 0, lebar, tinggi)
  return canvas
}

function canvasKeBlob(
  canvas: HTMLCanvasElement,
  tipe: 'image/webp' | 'image/jpeg',
  kualitas: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), tipe, kualitas)
  })
}

async function encodeDenganTipe(
  bitmap: ImageBitmap,
  tipe: 'image/webp' | 'image/jpeg'
): Promise<Blob | null> {
  let hasilTerakhir: Blob | null = null

  for (const sisiMaks of [1280, 960]) {
    const canvas = gambarKeCanvas(bitmap, sisiMaks)
    for (
      let q = KUALITAS_AWAL;
      q >= KUALITAS_MIN - 0.001;
      q = Number((q - KUALITAS_LANGKAH).toFixed(2))
    ) {
      const blob = await canvasKeBlob(canvas, tipe, q)
      if (!blob) return null
      if (blob.type !== tipe) {
        return null
      }
      hasilTerakhir = blob
      if (blob.size <= TARGET_BYTE) {
        return blob
      }
    }
  }

  return hasilTerakhir
}

function blobKeBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Gagal membaca hasil kompresi gambar.'))
        return
      }
      const indeksKoma = reader.result.indexOf(',')
      if (indeksKoma === -1) {
        reject(new Error('Format data gambar tidak valid.'))
        return
      }
      resolve(reader.result.slice(indeksKoma + 1))
    }
    reader.onerror = () => reject(new Error('Gagal mengonversi gambar.'))
    reader.readAsDataURL(blob)
  })
}

export async function kompresFoto(file: File): Promise<HasilKompresFoto> {
  if (!TIPE_DITERIMA.has(file.type)) {
    throw new Error('Format foto harus JPG, PNG, atau WebP.')
  }
  if (file.size === 0 || file.size > UKURAN_MENTAH_MAKS) {
    throw new Error('Ukuran foto mentah maksimal 10 MB.')
  }

  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new Error('Berkas gambar tidak dapat dibaca atau rusak.')
  }

  try {
    let tipeAkhir: 'image/webp' | 'image/jpeg' = 'image/webp'
    let blob = await encodeDenganTipe(bitmap, 'image/webp')

    if (!blob) {
      tipeAkhir = 'image/jpeg'
      blob = await encodeDenganTipe(bitmap, 'image/jpeg')
    }

    if (!blob) {
      throw new Error('Gagal mengompresi foto di browser.')
    }

    if (blob.size > BATAS.FOTO_MAKS_BYTE) {
      throw new Error(
        'Foto terlalu besar setelah dikompresi. Coba gunakan foto dengan resolusi lebih kecil.'
      )
    }

    const data = await blobKeBase64(blob)
    const urlPratinjau = URL.createObjectURL(blob)

    return {
      data,
      tipe: tipeAkhir,
      ukuran: blob.size,
      urlPratinjau,
    }
  } finally {
    bitmap.close()
  }
}
