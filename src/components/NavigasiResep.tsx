import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, List } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Resep } from '@/types/resep'

interface NavigasiResepProps {
  sebelumnya: Resep | null
  berikutnya: Resep | null
}

export function NavigasiResep({ sebelumnya, berikutnya }: NavigasiResepProps) {
  return (
    <nav
      aria-label="Navigasi antar resep"
      className="space-y-4 border-t border-border pt-6"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          to={sebelumnya ? `/resep/${sebelumnya.id}` : '/daftar-isi'}
          className="group flex min-h-24 flex-col justify-center rounded-2xl border border-border bg-kertas p-4 transition-colors hover:border-daun/25 hover:bg-daun-muda/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-daun"
        >
          <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <ChevronLeft className="size-3.5 shrink-0" aria-hidden="true" />
            {sebelumnya ? 'Resep sebelumnya' : 'Awal ebook'}
          </span>
          <span className="mt-2 line-clamp-2 font-display text-base font-semibold text-daun-tua transition-colors group-hover:text-daun">
            {sebelumnya ? sebelumnya.judul : 'Daftar Isi'}
          </span>
        </Link>

        <Link
          to={berikutnya ? `/resep/${berikutnya.id}` : '/daftar-isi'}
          className={cn(
            'group flex min-h-24 flex-col justify-center rounded-2xl border border-border bg-kertas p-4 transition-colors hover:border-daun/25 hover:bg-daun-muda/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-daun sm:items-end sm:text-right'
          )}
        >
          <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {berikutnya ? 'Resep berikutnya' : 'Akhir ebook'}
            <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
          </span>
          <span className="mt-2 line-clamp-2 font-display text-base font-semibold text-daun-tua transition-colors group-hover:text-daun">
            {berikutnya ? berikutnya.judul : 'Daftar Isi'}
          </span>
        </Link>
      </div>

      <div className="text-center">
        <Link
          to="/daftar-isi"
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-daun transition-colors hover:bg-daun-muda/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-daun"
        >
          <List className="size-4" aria-hidden="true" />
          Kembali ke Daftar Isi
        </Link>
      </div>
    </nav>
  )
}
