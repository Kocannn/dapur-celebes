import { Link } from "react-router-dom";
import { useDataEbook } from "@/lib/data-context";

export function KakiSitus() {
  const { site } = useDataEbook();
  const whatsapp = site.kontak.whatsapp.trim();
  const adaWhatsapp = whatsapp !== "";
  const tahun = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-border bg-kertas/65">
      <div className="grid w-full gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.4fr_0.8fr_1fr] lg:px-12 xl:px-16 2xl:px-24">
        <div className="space-y-4">
          <Link
            to="/"
            className="group inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-daun"
          >
            {/* <span className="grid size-9 place-items-center rounded-xl bg-daun text-krim transition-colors group-hover:bg-daun-tua">
              <BookOpen className="size-4" aria-hidden="true" />
            </span> */}
            <span className="font-display text-lg font-semibold text-daun-tua">
              {site.judul}
            </span>
          </Link>
          <p className="max-w-sm text-sm leading-6 text-muted-foreground">
            {site.deskripsiSitus}
          </p>
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {site.namaProyek}
          </p>
        </div>

        <nav aria-label="Navigasi kaki situs" className="space-y-3">
          <p className="eyebrow">Jelajahi</p>
          <ul className="space-y-1">
            <li>
              <Link
                to="/daftar-isi"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-daun-tua underline-offset-4 hover:text-daun hover:underline"
              >
                Daftar Isi
              </Link>
            </li>
            <li>
              <Link
                to="/tentang"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-daun-tua underline-offset-4 hover:text-daun hover:underline"
              >
                Tentang Hampers &amp; Proyek
              </Link>
            </li>
            {adaWhatsapp && (
              <li>
                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-daun-tua underline-offset-4 hover:text-daun hover:underline"
                >
                  WhatsApp Pengelola
                </a>
              </li>
            )}
          </ul>
        </nav>

        <div className="space-y-3">
          <p className="eyebrow">Catatan</p>
          <p className="text-sm leading-6 text-muted-foreground">
            {site.kredit}
          </p>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="flex w-full flex-col gap-1.5 px-5 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
          <p>
            &copy; {tahun} {site.namaProyek}
          </p>
          <p>Ebook resep digital kuliner Sulawesi.</p>
        </div>
      </div>
    </footer>
  );
}
