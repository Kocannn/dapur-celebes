import { useEffect } from 'react'

export function useMetaHalaman(judul: string, deskripsi: string) {
  useEffect(() => {
    document.title = judul

    let meta = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    )
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'description'
      document.head.appendChild(meta)
    }
    meta.content = deskripsi
  }, [judul, deskripsi])
}
