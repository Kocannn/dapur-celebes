import { useEffect, useState } from 'react'
import { Check, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ChecklistBahanProps {
  resepId: string
  bahan: string[]
}

function bacaTersimpan(resepId: string, panjangMaks: number): number[] {
  try {
    const mentah = window.localStorage.getItem(`bahan-checked:${resepId}`)
    if (!mentah) return []
    const parsed: unknown = JSON.parse(mentah)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (n): n is number =>
        typeof n === 'number' &&
        Number.isInteger(n) &&
        n >= 0 &&
        n < panjangMaks
    )
  } catch {
    return []
  }
}

export function ChecklistBahan({ resepId, bahan }: ChecklistBahanProps) {
  const [tercentang, setTercentang] = useState<number[]>(() =>
    bacaTersimpan(resepId, bahan.length)
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(
        `bahan-checked:${resepId}`,
        JSON.stringify(tercentang)
      )
    } catch {
      // Abaikan bila penyimpanan lokal tidak tersedia
    }
  }, [resepId, tercentang])

  function ubahCentang(indeks: number) {
    setTercentang((sebelumnya) =>
      sebelumnya.includes(indeks)
        ? sebelumnya.filter((i) => i !== indeks)
        : [...sebelumnya, indeks]
    )
  }

  function resetCentang() {
    setTercentang([])
  }

  const persen =
    bahan.length === 0
      ? 0
      : Math.round((tercentang.length / bahan.length) * 100)

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-daun" aria-live="polite">
            {tercentang.length} dari {bahan.length} bahan siap
          </p>
          {tercentang.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetCentang}
              className="min-h-11 gap-1.5 px-3 text-xs font-semibold text-daun"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </Button>
          )}
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-daun-muda"
          role="progressbar"
          aria-label="Progres bahan"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={persen}
        >
          <div
            className="h-full rounded-full bg-daun transition-[width] duration-300"
            style={{ width: `${persen}%` }}
          />
        </div>
      </div>

      <ul className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border bg-kertas">
        {bahan.map((item, idx) => {
          const selesai = tercentang.includes(idx)
          const inputId = `bahan-${resepId}-${idx}`
          return (
            <li key={idx}>
              <label
                htmlFor={inputId}
                className="flex cursor-pointer items-start gap-3 px-4 py-3.5 select-none"
              >
                <input
                  id={inputId}
                  type="checkbox"
                  checked={selesai}
                  onChange={() => ubahCentang(idx)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border border-input bg-kertas text-transparent transition-colors peer-checked:border-daun peer-checked:bg-daun peer-checked:text-krim peer-focus-visible:ring-3 peer-focus-visible:ring-ring/40"
                >
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                <span
                  className={cn(
                    'flex-1 text-base leading-7 text-tinta transition-opacity',
                    selesai && 'line-through opacity-50'
                  )}
                >
                  {item}
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
