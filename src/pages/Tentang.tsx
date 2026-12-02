import { Link } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/button'
import { useDataEbook } from '@/lib/data-context'
import { cn } from '@/lib/utils'

export function Tentang() {
  const { site } = useDataEbook()

  return (
    <div className="mx-auto max-w-[680px] space-y-5 px-4 py-8">
      <h1 className="font-display text-2xl font-semibold text-aren sm:text-3xl">
        Tentang {site.namaProyek}
      </h1>
      {site.tentang.cerita.map((paragraf, idx) => (
        <p key={idx} className="text-base leading-[1.65] text-tinta">
          {paragraf}
        </p>
      ))}
      <div className="pt-2">
        <Link
          to="/daftar-isi"
          className={cn(
            buttonVariants({ variant: 'default' }),
            'min-h-11 px-5 font-semibold'
          )}
        >
          Kembali ke Daftar Isi
        </Link>
      </div>
    </div>
  )
}
