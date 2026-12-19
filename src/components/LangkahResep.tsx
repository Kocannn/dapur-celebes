import { cn } from '@/lib/utils'

interface LangkahResepProps {
  langkah: string[]
}

export function LangkahResep({ langkah }: LangkahResepProps) {
  return (
    <ol className="space-y-0">
      {langkah.map((teks, indeks) => (
        <li key={indeks} className="flex gap-4">
          <div className="flex flex-col items-center">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-full border border-daun/20 bg-daun-muda font-display text-sm font-semibold text-daun-tua"
            >
              {String(indeks + 1).padStart(2, '0')}
            </span>
            {indeks < langkah.length - 1 && (
              <span
                aria-hidden="true"
                className="mt-2 w-px flex-1 bg-border"
              />
            )}
          </div>
          <p
            className={cn(
              'max-w-[70ch] flex-1 text-base leading-7 text-tinta',
              indeks < langkah.length - 1 ? 'pb-6' : 'pb-0'
            )}
          >
            {teks}
          </p>
        </li>
      ))}
    </ol>
  )
}
