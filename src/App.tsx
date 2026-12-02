import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { KakiSitus } from '@/components/KakiSitus'
import { KepalaRingkas } from '@/components/KepalaRingkas'
import { Button } from '@/components/ui/button'
import { DataProvider } from '@/lib/DataProvider'
import { bersihkanChecklistUsang, muatData, resepTerbit } from '@/lib/data'
import { DaftarIsi } from '@/pages/DaftarIsi'
import { DetailResep } from '@/pages/DetailResep'
import { Sampul } from '@/pages/Sampul'
import { Tentang } from '@/pages/Tentang'
import { TidakDitemukan } from '@/pages/TidakDitemukan'
import type { Resep, SiteData } from '@/types/resep'

type StatusMuat =
  | { tahap: 'memuat' }
  | { tahap: 'gagal'; pesan: string }
  | { tahap: 'siap'; semuaResep: Resep[]; daftarResep: Resep[]; site: SiteData }

function ScrollKeAtas() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

function App() {
  const [status, setStatus] = useState<StatusMuat>({ tahap: 'memuat' })
  const [percobaan, setPercobaan] = useState(0)

  useEffect(() => {
    let aktif = true

    muatData()
      .then(({ resep, site }) => {
        if (!aktif) return
        bersihkanChecklistUsang(resep)
        setStatus({
          tahap: 'siap',
          semuaResep: resep,
          daftarResep: resepTerbit(resep),
          site,
        })
      })
      .catch((err: unknown) => {
        if (!aktif) return
        const pesan =
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat memuat data ebook.'
        setStatus({ tahap: 'gagal', pesan })
      })

    return () => {
      aktif = false
    }
  }, [percobaan])

  function cobaLagi() {
    setStatus({ tahap: 'memuat' })
    setPercobaan((n) => n + 1)
  }

  if (status.tahap === 'memuat') {
    return (
      <main className="mx-auto flex min-h-screen max-w-[680px] items-center justify-center px-4">
        <p className="text-base text-muted-foreground">Memuat ebook resep...</p>
      </main>
    )
  }

  if (status.tahap === 'gagal') {
    return (
      <main className="mx-auto flex min-h-screen max-w-[680px] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-display text-2xl font-semibold text-aren">
          Data tidak dapat dimuat
        </h1>
        <p className="max-w-[440px] text-sm text-tinta/85">{status.pesan}</p>
        <Button onClick={cobaLagi} className="min-h-11 px-5 font-semibold">
          Coba lagi
        </Button>
      </main>
    )
  }

  return (
    <DataProvider
      value={{
        semuaResep: status.semuaResep,
        daftarResep: status.daftarResep,
        site: status.site,
      }}
    >
      <ScrollKeAtas />
      <div className="flex min-h-screen flex-col bg-krim text-tinta">
        <KepalaRingkas />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Sampul />} />
            <Route path="/daftar-isi" element={<DaftarIsi />} />
            <Route path="/resep/:id" element={<DetailResep />} />
            <Route path="/tentang" element={<Tentang />} />
            <Route path="*" element={<TidakDitemukan />} />
          </Routes>
        </main>
        <KakiSitus />
      </div>
    </DataProvider>
  )
}

export default App
