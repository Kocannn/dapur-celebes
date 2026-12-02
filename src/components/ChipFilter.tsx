import { KATEGORI } from '@/types/resep'
import { cn } from '@/lib/utils'

interface ChipFilterProps {
  aktif: string
  onPilih: (kategori: string) => void
}

const PILIHAN_CHIP = ['Semua', ...KATEGORI] as const

export function ChipFilter({ aktif, onPilih }: ChipFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filter kategori resep"
      className="flex flex-wrap gap-2"
    >
      {PILIHAN_CHIP.map((kategori) => {
        const terpilih = aktif === kategori
        return (
          <button
            key={kategori}
            type="button"
            aria-pressed={terpilih}
            onClick={() => onPilih(kategori)}
            className={cn(
              'min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta',
              terpilih
                ? 'border-aren bg-aren text-krim'
                : 'border-border bg-card text-tinta hover:bg-secondary'
            )}
          >
            {kategori}
          </button>
        )
      })}
    </div>
  )
}
