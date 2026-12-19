import { useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, Search, SearchX, X } from 'lucide-react'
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

  const hitunganKategori: Record<string, number> = {
    Semua: daftarResep.length,
  }
  for (const resep of daftarResep) {
    hitunganKategori[resep.kategori] =
      (hitunganKategori[resep.kategori] ?? 0) + 1
  }

  const jumlahAsal = new Set(daftarResep.map((r) => r.asal)).size
  const jumlahKategori = new Set(daftarResep.map((r) => r.kategori)).size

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
    <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
      <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-14 lg:py-16">
        <div className="min-w-0 space-y-8">
          <header className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-emas" aria-hidden="true" />
              <p className="eyebrow">Indeks resep</p>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2">
                <h1 className="font-display text-4xl font-semibold tracking-[-0.03em] text-daun-tua sm:text-5xl">
                  Daftar Isi
                </h1>
                <p className="max-w-xl text-base leading-7 text-tinta/70">
                  Telusuri resep berdasarkan judul, daerah asal, atau bahan.
                  Dari kudapan panggang sampai minuman hangat.
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-kertas px-4 py-3 text-right shadow-sm">
                <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                  Total
                </p>
                <p className="font-display text-2xl font-semibold leading-none text-daun-tua">
                  {daftarResep.length}
                </p>
              </div>
            </div>
          </header>

          <section aria-label="Pencarian dan filter" className="space-y-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={queryMentah}
                onChange={(e) => ubahQuery(e.target.value)}
                placeholder="Cari judul, daerah asal, atau bahan (mis. sagu, jahe)..."
                aria-label="Cari resep"
                className="h-12 rounded-full border-border bg-kertas pr-12 pl-11 text-base shadow-sm [&::-webkit-search-cancel-button]:appearance-none md:text-base"
              />
              {queryMentah && (
                <button
                  type="button"
                  onClick={() => ubahQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-daun-muda hover:text-daun focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-daun"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <ChipFilter
              aktif={kategoriAktif}
              onPilih={ubahKategori}
              hitungan={hitunganKategori}
            />
          </section>

          <section ref={daftarRef} className="scroll-mt-24 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <p className="text-sm text-muted-foreground">
                Menampilkan{' '}
                <span className="font-semibold text-daun-tua">
                  {hasil.length}
                </span>{' '}
                resep
                {kategoriAktif !== 'Semua' && (
                  <>
                    {' '}
                    dalam{' '}
                    <span className="font-semibold text-daun-tua">
                      {kategoriAktif}
                    </span>
                  </>
                )}
              </p>
              {(kataKunci !== '' || kategoriAktif !== 'Semua') && (
                <button
                  type="button"
                  onClick={resetFilter}
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-daun underline-offset-4 hover:underline"
                >
                  Reset filter
                </button>
              )}
            </div>

            {hasil.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
                {hasil.map(({ resep, nomor }) => (
                  <KartuResep key={resep.id} resep={resep} nomor={nomor} />
                ))}
              </div>
            ) : (
              <div className="rounded-[1.75rem] border border-dashed border-border bg-kertas p-10 text-center">
                <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-daun-muda text-daun">
                  <SearchX className="size-5" aria-hidden="true" />
                </div>
                <p className="mt-4 font-display text-xl font-semibold text-daun-tua">
                  Resep tidak ditemukan
                </p>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                  Tidak ada resep yang cocok dengan pencarian atau kategori yang
                  dipilih.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetFilter}
                  className="mt-5 min-h-11 px-5 font-semibold text-daun-tua"
                >
                  Tampilkan semua resep
                </Button>
              </div>
            )}
          </section>
        </div>

        <aside className="hidden space-y-5 lg:sticky lg:top-24 lg:block lg:self-start">
          <section className="rounded-[1.75rem] border border-border bg-kertas p-6 shadow-[0_20px_50px_-35px_rgba(39,59,46,0.5)]">
            <p className="eyebrow">Ringkasan</p>
            <dl className="mt-4 divide-y divide-border">
              <div className="flex items-baseline justify-between gap-4 py-3 first:pt-0">
                <dt className="text-sm text-muted-foreground">Resep</dt>
                <dd className="font-display text-3xl font-semibold leading-none text-daun-tua">
                  {daftarResep.length}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-sm text-muted-foreground">Daerah asal</dt>
                <dd className="font-display text-3xl font-semibold leading-none text-daun-tua">
                  {jumlahAsal}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3 last:pb-0">
                <dt className="text-sm text-muted-foreground">Kategori</dt>
                <dd className="font-display text-3xl font-semibold leading-none text-daun-tua">
                  {jumlahKategori}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-[1.75rem] border border-emas/25 bg-emas/10 p-6">
            <p className="font-display text-lg font-semibold text-daun-tua">
              Cari lewat bahan
            </p>
            <p className="mt-2 text-sm leading-6 text-tinta/70">
              Ketik nama bahan seperti sagu, jahe, atau kelapa untuk menemukan
              resep yang paling cocok.
            </p>
          </section>

          <Link
            to="/kirim-resep"
            className="group flex items-center justify-between gap-3 rounded-[1.75rem] border border-daun/25 bg-daun-muda/40 p-5 text-sm font-semibold text-daun-tua transition-colors hover:bg-daun-muda/70"
          >
            Punya resep? Kirim kontribusi
            <ArrowUpRight
              className="size-4 text-daun transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>

          <Link
            to="/tentang"
            className="group flex items-center justify-between gap-3 rounded-[1.75rem] border border-border bg-kertas p-5 text-sm font-semibold text-daun-tua transition-colors hover:border-daun/25 hover:bg-daun-muda/30"
          >
            Tentang proyek &amp; hampers
            <ArrowUpRight
              className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </aside>
      </div>
    </div>
  )
}
