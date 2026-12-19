import { KATEGORI } from '@/types/resep'
import { cn } from '@/lib/utils'

interface ChipFilterProps {
  aktif: string
  onPilih: (kategori: string) => void
  hitungan?: Record<string, number>
}

const PILIHAN_CHIP = ['Semua', ...KATEGORI] as const

export function ChipFilter({ aktif, onPilih, hitungan }: ChipFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filter kategori resep"
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {PILIHAN_CHIP.map((kategori) => {
        const terpilih = aktif === kategori
        const jumlah = hitungan?.[kategori]
        return (
          <button
            key={kategori}
            type="button"
            aria-pressed={terpilih}
            onClick={() => onPilih(kategori)}
            className={cn(
              'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-daun',
              terpilih
                ? 'border-daun bg-daun text-krim'
                : 'border-border bg-kertas text-tinta/75 hover:border-daun/30 hover:text-daun-tua'
            )}
          >
            {kategori}
            {typeof jumlah === 'number' && (
              <span
                className={cn(
                  'text-xs tabular-nums',
                  terpilih ? 'text-krim/80' : 'text-muted-foreground'
                )}
              >
                {jumlah}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
