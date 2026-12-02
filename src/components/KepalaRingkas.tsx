import { Link } from 'react-router-dom'
import { BookOpen, List } from 'lucide-react'
import { useDataEbook } from '@/lib/data-context'

export function KepalaRingkas() {
  const { site } = useDataEbook()

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-krim/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[680px] items-center justify-between gap-3 px-4">
        <Link
          to="/"
          className="flex min-h-11 items-center gap-2 text-aren hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
        >
          <BookOpen className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate font-display text-base font-semibold">
            {site.judul}
          </span>
        </Link>

        <Link
          to="/daftar-isi"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-aren transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
        >
          <List className="size-4 shrink-0" aria-hidden="true" />
          <span>Daftar Isi</span>
        </Link>
      </div>
    </header>
  )
}
