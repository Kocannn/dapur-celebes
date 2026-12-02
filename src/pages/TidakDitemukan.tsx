import { Link } from 'react-router-dom'
import { List } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { useDataEbook } from '@/lib/data-context'
import { useMetaHalaman } from '@/lib/useMetaHalaman'
import { cn } from '@/lib/utils'

interface TidakDitemukanProps {
  judul?: string
  pesan?: string
}

export function TidakDitemukan({
  judul = 'Halaman tidak ditemukan',
  pesan = 'Alamat yang Anda buka tidak tersedia di ebook resep ini.',
}: TidakDitemukanProps) {
  const { site } = useDataEbook()
  useMetaHalaman(`${judul} — ${site.judul}`, pesan)

  return (
    <div className="mx-auto max-w-[680px] space-y-4 px-4 py-14 text-center">
      <h1 className="font-display text-2xl font-semibold text-aren sm:text-3xl">
        {judul}
      </h1>
      <p className="mx-auto max-w-[440px] text-base text-tinta/85">{pesan}</p>
      <div className="pt-2">
        <Link
          to="/daftar-isi"
          className={cn(
            buttonVariants({ variant: 'default' }),
            'min-h-11 gap-2 px-5 font-semibold'
          )}
        >
          <List className="size-4" aria-hidden="true" />
          Kembali ke Daftar Isi
        </Link>
      </div>
    </div>
  )
}
