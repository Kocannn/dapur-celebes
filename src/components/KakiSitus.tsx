import { Link } from 'react-router-dom'
import { useDataEbook } from '@/lib/data-context'

export function KakiSitus() {
  const { site } = useDataEbook()
  const adaWhatsapp = site.kontak.whatsapp.trim() !== ''

  return (
    <footer className="mt-12 border-t border-emas/40 bg-secondary/45">
      <div className="mx-auto max-w-[680px] space-y-3 px-4 py-8 text-sm text-tinta/85">
        <p className="font-display text-base font-semibold text-aren">
          {site.namaProyek}
        </p>
        <p>{site.deskripsiSitus}</p>
        <p className="text-xs text-muted-foreground">{site.kredit}</p>

        <nav
          aria-label="Navigasi kaki situs"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2"
        >
          <Link
            to="/daftar-isi"
            className="inline-flex min-h-11 items-center font-semibold text-aren underline-offset-4 hover:underline"
          >
            Daftar Isi
          </Link>
          <Link
            to="/tentang"
            className="inline-flex min-h-11 items-center font-semibold text-aren underline-offset-4 hover:underline"
          >
            Tentang Hampers &amp; Proyek
          </Link>
          {adaWhatsapp && (
            <a
              href={`https://wa.me/${site.kontak.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-semibold text-aren underline-offset-4 hover:underline"
            >
              WhatsApp Pengelola
            </a>
          )}
        </nav>
      </div>
    </footer>
  )
}
