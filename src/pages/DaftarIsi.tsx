import { useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, UtensilsCrossed } from 'lucide-react'
import { ChipFilter } from '@/components/ChipFilter'
import { KartuResep } from '@/components/KartuResep'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useDataEbook } from '@/lib/data-context'
import { useMetaHalaman } from '@/lib/useMetaHalaman'
import { KATEGORI } from '@/types/resep'

function normalisasi(teks: string): string {
  return teks.toLowerCase().replace(/\s+/g, ' ').trim()
}

export function DaftarIsi() {
  const { daftarResep, site } = useDataEbook()
  useMetaHalaman(
    `Daftar Isi — ${site.judul}`,
    `Telusuri ${daftarResep.length} resep kuliner tradisional Sulawesi dalam ${site.judul}.`
  )
  const [searchParams, setSearchParams] = useSearchParams()
  const daftarRef = useRef<HTMLDivElement>(null)

  const queryMentah = searchParams.get('q') ?? ''
  const kategoriParam = searchParams.get('kategori') ?? 'Semua'
  const kategoriAktif =
    kategoriParam === 'Semua' ||
    (KATEGORI as readonly string[]).includes(kategoriParam)
      ? kategoriParam
      : 'Semua'

  function ubahQuery(nilai: string) {
    const baru = new URLSearchParams(searchParams)
    if (nilai.trim() === '') {
      baru.delete('q')
    } else {
      baru.set('q', nilai)
    }
    setSearchParams(baru, { replace: true })
  }

  function ubahKategori(kategori: string) {
    const baru = new URLSearchParams(searchParams)
    if (kategori === 'Semua') {
      baru.delete('kategori')
    } else {
      baru.set('kategori', kategori)
    }
    setSearchParams(baru, { replace: true })
    daftarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function resetFilter() {
    setSearchParams({}, { replace: true })
  }

  const kataKunci = normalisasi(queryMentah)
  const hasil = daftarResep
    .map((resep, idx) => ({ resep, nomor: idx + 1 }))
    .filter(({ resep }) => {
      if (kategoriAktif !== 'Semua' && resep.kategori !== kategoriAktif) {
        return false
      }
      if (!kataKunci) return true
      const gabungBahan = resep.bahan.join(' ')
      const target = normalisasi(`${resep.judul} ${resep.asal} ${gabungBahan}`)
      return target.includes(kataKunci)
    })

  return (
    <div className="mx-auto max-w-[680px] space-y-5 px-4 py-6 sm:py-8">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-aren">
          <UtensilsCrossed className="size-5 shrink-0" aria-hidden="true" />
          <h1 className="font-display text-2xl font-semibold sm:text-3xl">
            Daftar Isi
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          {daftarResep.length} resep kuliner Sulawesi siap dibaca.
        </p>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={queryMentah}
            onChange={(e) => ubahQuery(e.target.value)}
            placeholder="Cari judul, daerah asal, atau bahan (mis. sagu, jahe)..."
            aria-label="Cari resep"
            className="h-11 rounded-xl bg-card pl-10 text-base"
          />
        </div>

        <ChipFilter aktif={kategoriAktif} onPilih={ubahKategori} />
      </div>

      <div ref={daftarRef} className="scroll-mt-20 space-y-3">
        {hasil.length > 0 ? (
          hasil.map(({ resep, nomor }) => (
            <KartuResep key={resep.id} resep={resep} nomor={nomor} />
          ))
        ) : (
          <div className="rounded-xl border border-border bg-card p-6 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-aren">
              Resep tidak ditemukan
            </p>
            <p className="text-sm text-muted-foreground">
              Tidak ada resep yang cocok dengan pencarian atau kategori yang
              dipilih.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={resetFilter}
              className="min-h-11 px-5 font-semibold text-aren"
            >
              Tampilkan semua resep
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
