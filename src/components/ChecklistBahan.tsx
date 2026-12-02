import { useEffect, useState } from 'react'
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

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="font-semibold text-kelor" aria-live="polite">
          {tercentang.length} dari {bahan.length} bahan siap
        </p>
        {tercentang.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetCentang}
            className="min-h-11 px-3 text-xs font-semibold text-aren"
          >
            Reset centang
          </Button>
        )}
      </div>

      <ul className="divide-y divide-border/70 rounded-xl border border-border bg-card">
        {bahan.map((item, idx) => {
          const selesai = tercentang.includes(idx)
          const inputId = `bahan-${resepId}-${idx}`
          return (
            <li key={idx}>
              <label
                htmlFor={inputId}
                className="flex min-h-12 cursor-pointer items-center gap-3 px-4 py-3 select-none"
              >
                <input
                  id={inputId}
                  type="checkbox"
                  checked={selesai}
                  onChange={() => ubahCentang(idx)}
                  className="size-5 shrink-0 rounded border-input accent-kelor focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
                />
                <span
                  className={cn(
                    'flex-1 text-base leading-[1.55] text-tinta transition-opacity',
                    selesai && 'line-through opacity-60'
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
