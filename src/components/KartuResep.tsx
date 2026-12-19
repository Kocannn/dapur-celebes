import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { WARNA_KATEGORI } from '@/lib/kategori'
import { cn } from '@/lib/utils'
import type { Resep } from '@/types/resep'

interface KartuResepProps {
  resep: Resep
  nomor: number
}

export function KartuResep({ resep, nomor }: KartuResepProps) {
  const nomorTeks = String(nomor).padStart(2, '0')
  const sumberGambar = resep.gambar ?? '/ilustrasi/pola.svg'
  const teksAlt = resep.gambar
    ? `Foto hidangan ${resep.judul}`
    : `Ilustrasi pengganti untuk resep ${resep.judul}`

  return (
    <Link
      to={`/resep/${resep.id}`}
      className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-daun"
    >
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-kertas transition duration-300 group-hover:-translate-y-0.5 group-hover:border-daun/25 group-hover:shadow-[0_18px_40px_-24px_rgba(39,59,46,0.35)]">
        <div className="relative aspect-[16/10] overflow-hidden bg-daun-muda">
          <img
            src={sumberGambar}
            alt={teksAlt}
            width={640}
            height={400}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-tinta/35 via-transparent to-transparent"
          />
          <span
            className={cn(
              'absolute top-3 left-3 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm',
              WARNA_KATEGORI[resep.kategori],
              'bg-kertas/95'
            )}
          >
            {resep.kategori}
          </span>
          <span className="absolute top-3 right-3 rounded-full bg-tinta/70 px-2.5 py-1 font-display text-sm font-semibold leading-none text-krim backdrop-blur-sm">
            {nomorTeks}
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-daun">
              {resep.asal}
            </p>
            <h3 className="line-clamp-2 font-display text-xl font-semibold leading-snug text-daun-tua transition-colors group-hover:text-daun">
              {resep.judul}
            </h3>
            <p className="line-clamp-2 text-sm leading-6 text-tinta/70">
              {resep.deskripsi}
            </p>
          </div>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-3">
            <p className="text-xs text-muted-foreground">
              {resep.bahan.length} bahan &middot; {resep.langkah.length} langkah
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-daun">
              Baca
              <ArrowUpRight
                className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}
