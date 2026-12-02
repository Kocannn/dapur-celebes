interface LangkahResepProps {
  langkah: string[]
}

export function LangkahResep({ langkah }: LangkahResepProps) {
  return (
    <ol className="space-y-5">
      {langkah.map((teks, indeks) => (
        <li key={indeks} className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="w-8 shrink-0 font-display text-2xl font-semibold leading-none text-aren"
          >
            {indeks + 1}
          </span>
          <p className="flex-1 pt-0.5 text-base leading-[1.65] text-tinta">
            {teks}
          </p>
        </li>
      ))}
    </ol>
  )
}
