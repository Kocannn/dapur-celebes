import { Link } from 'react-router-dom'
import { BookOpen, ChefHat } from 'lucide-react'
import { KartuResep } from '@/components/KartuResep'
import { PemisahOrnamen } from '@/components/PemisahOrnamen'
import { TombolBagikan } from '@/components/TombolBagikan'
import { buttonVariants } from '@/components/ui/button'
import { useDataEbook } from '@/lib/data-context'
import { useMetaHalaman } from '@/lib/useMetaHalaman'
import { cn } from '@/lib/utils'

export function Sampul() {
  const { daftarResep, site } = useDataEbook()
  useMetaHalaman(site.judul, site.deskripsiSitus)

  const jumlahResep = daftarResep.length
  const jumlahAsal = new Set(daftarResep.map((r) => r.asal)).size
  const jumlahKategori = new Set(daftarResep.map((r) => r.kategori)).size
  const cuplikan = daftarResep.slice(0, 3)
  const gambarSampul = site.gambarSampul ?? '/ilustrasi/sampul.svg'

  return (
    <div className="mx-auto max-w-[680px] px-4 py-6 sm:py-8">
      <div className="mb-5 flex items-center justify-center gap-2 border-y border-emas/50 py-2 text-center text-xs font-semibold tracking-wider text-aren uppercase">
        <ChefHat className="size-4 shrink-0" aria-hidden="true" />
        <span>{site.namaProyek}</span>
      </div>

      <section aria-labelledby="judul-sampul" className="space-y-5">
        <div className="overflow-hidden rounded-2xl border border-emas/40 bg-aren shadow-sm">
          <img
            src={gambarSampul}
            alt={`Ilustrasi sampul ${site.judul}`}
            width={800}
            height={450}
            className="aspect-[16/9] w-full object-cover"
          />
        </div>

        <div className="space-y-3 text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-aren uppercase">
            Ebook Resep
          </p>
          <h1
            id="judul-sampul"
            className="font-display text-3xl font-semibold leading-tight text-aren sm:text-4xl"
          >
            {site.judul}
          </h1>
          <p className="mx-auto max-w-[540px] text-base leading-relaxed text-tinta/85">
            {site.subjudul}
          </p>
        </div>

        <dl className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-card p-4 text-center">
          <div>
            <dt className="text-xs text-muted-foreground">Resep</dt>
            <dd className="font-display text-2xl font-semibold text-aren">
              {jumlahResep}
            </dd>
          </div>
          <div className="border-x border-border">
            <dt className="text-xs text-muted-foreground">Daerah Asal</dt>
            <dd className="font-display text-2xl font-semibold text-aren">
              {jumlahAsal}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Kategori</dt>
            <dd className="font-display text-2xl font-semibold text-aren">
              {jumlahKategori}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col items-center gap-3 pt-1">
          <Link
            to="/daftar-isi"
            className={cn(
              buttonVariants({ variant: 'default', size: 'lg' }),
              'min-h-12 w-full gap-2 rounded-xl px-6 text-base font-semibold sm:w-auto'
            )}
          >
            <BookOpen className="size-5" aria-hidden="true" />
            Mulai Membaca
          </Link>
          <TombolBagikan
            judul={site.judul}
            teks={site.subjudul}
            url={`${window.location.origin}/`}
            label="Bagikan ebook"
            variant="ghost"
          />
        </div>
      </section>

      <div className="my-8">
        <PemisahOrnamen />
      </div>

      <section aria-labelledby="cuplikan-resep" className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2
            id="cuplikan-resep"
            className="font-display text-xl font-semibold text-aren"
          >
            Cuplikan Resep
          </h2>
          <Link
            to="/daftar-isi"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-aren underline-offset-4 hover:underline"
          >
            Lihat semua resep
          </Link>
        </div>

        <div className="space-y-3">
          {cuplikan.map((resep, idx) => (
            <KartuResep key={resep.id} resep={resep} nomor={idx + 1} />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="ajakan-tentang"
        className="mt-8 rounded-xl border border-emas/50 bg-secondary/55 p-5"
      >
        <h2
          id="ajakan-tentang"
          className="font-display text-lg font-semibold text-aren"
        >
          Tentang Hampers &amp; Cerita di Baliknya
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-tinta/85">
          Kenali kue bagea, gula semut, dan kisah proyek sosial yang
          menghadirkan ebook pendamping ini.
        </p>
        <Link
          to="/tentang"
          className={cn(
            buttonVariants({ variant: 'outline' }),
            'mt-3 min-h-11 font-semibold text-aren'
          )}
        >
          Baca selengkapnya
        </Link>
      </section>
    </div>
  )
}
