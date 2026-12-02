import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, List } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Resep } from '@/types/resep'

interface NavigasiResepProps {
  sebelumnya: Resep | null
  berikutnya: Resep | null
}

export function NavigasiResep({ sebelumnya, berikutnya }: NavigasiResepProps) {
  return (
    <nav aria-label="Navigasi antar resep" className="space-y-3 pt-4">
      <div className="grid grid-cols-2 gap-3">
        {sebelumnya ? (
          <Link
            to={`/resep/${sebelumnya.id}`}
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-auto min-h-14 flex-col items-start justify-center gap-0.5 whitespace-normal px-3 py-2.5 text-left'
            )}
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <ChevronLeft className="size-3.5 shrink-0" aria-hidden="true" />
              Resep Sebelumnya
            </span>
            <span className="line-clamp-2 text-sm font-semibold text-aren">
              {sebelumnya.judul}
            </span>
          </Link>
        ) : (
          <Link
            to="/daftar-isi"
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-auto min-h-14 flex-col items-start justify-center gap-0.5 whitespace-normal px-3 py-2.5 text-left'
            )}
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <ChevronLeft className="size-3.5 shrink-0" aria-hidden="true" />
              Awal Ebook
            </span>
            <span className="text-sm font-semibold text-aren">Daftar Isi</span>
          </Link>
        )}

        {berikutnya ? (
          <Link
            to={`/resep/${berikutnya.id}`}
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-auto min-h-14 flex-col items-end justify-center gap-0.5 whitespace-normal px-3 py-2.5 text-right'
            )}
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              Resep Berikutnya
              <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
            </span>
            <span className="line-clamp-2 text-sm font-semibold text-aren">
              {berikutnya.judul}
            </span>
          </Link>
        ) : (
          <Link
            to="/daftar-isi"
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-auto min-h-14 flex-col items-end justify-center gap-0.5 whitespace-normal px-3 py-2.5 text-right'
            )}
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              Akhir Ebook
              <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold text-aren">Daftar Isi</span>
          </Link>
        )}
      </div>

      <div className="text-center">
        <Link
          to="/daftar-isi"
          className={cn(
            buttonVariants({ variant: 'ghost' }),
            'min-h-11 gap-2 text-sm font-semibold text-aren'
          )}
        >
          <List className="size-4" aria-hidden="true" />
          Kembali ke Daftar Isi
        </Link>
      </div>
    </nav>
  )
}
