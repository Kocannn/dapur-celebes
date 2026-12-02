import { Link, NavLink, useLocation } from "react-router-dom";
import { useDataEbook } from "@/lib/data-context";
import { cn } from "@/lib/utils";

const NAVIGASI = [
  { ke: "/", label: "Sampul", akhir: true },
  { ke: "/daftar-isi", label: "Daftar Isi" },
  { ke: "/tentang", label: "Tentang" },
] as const;

const LOGO_KOMUNITAS = [
  { src: "/images/logo-floin.png", alt: "Floin Hub", kotak: true },
  { src: "/images/logo-isra.png", alt: "Isra", kotak: false },
  { src: "/images/logo-ranger.png", alt: "Ranger Market", kotak: true },
] as const;

export function KepalaRingkas() {
  const { site } = useDataEbook();
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-krim/85 backdrop-blur-md">
      <div className="flex h-16 w-full items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <Link
          to="/"
          aria-label={`${site.judul} — beranda kolaborasi Floin Hub, Isra, dan Ranger Market`}
          className="group flex min-h-11 min-w-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-daun"
        >
          <span className="flex shrink-0 items-center gap-2.5 rounded-full border border-border/80 bg-white/90 px-2 py-1 shadow-sm sm:gap-3 sm:px-2.5">
            {LOGO_KOMUNITAS.map((logo) => (
              <img
                key={logo.src}
                src={logo.src}
                alt={logo.alt}
                className={cn(
                  "h-6 w-auto shrink-0 object-contain sm:h-7 md:h-8",
                  logo.kotak && "rounded-sm",
                )}
                loading="eager"
                decoding="async"
              />
            ))}
          </span>

          <span
            className="hidden h-8 w-px shrink-0 bg-border/80 md:block"
            aria-hidden="true"
          />

          {/* <span className="hidden size-9 shrink-0 place-items-center rounded-xl bg-daun text-krim shadow-sm transition-colors group-hover:bg-daun-tua md:grid">
            <BookOpen className="size-4" aria-hidden="true" />
          </span> */}

          <span className="hidden min-w-0 md:block">
            <span className="block truncate font-display text-[15px] font-semibold leading-tight text-daun-tua">
              {site.judul}
            </span>
            <span className="hidden text-[10px] uppercase tracking-[0.18em] text-muted-foreground lg:block">
              {site.namaProyek}
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="flex shrink-0 items-center gap-1"
        >
          {NAVIGASI.map((item) => (
            <NavLink
              key={item.ke}
              to={item.ke}
              end={"akhir" in item ? item.akhir : undefined}
              className={({ isActive }) => {
                const aktif =
                  isActive ||
                  (item.ke === "/daftar-isi" && pathname.startsWith("/resep"));
                return cn(
                  "inline-flex min-h-11 items-center rounded-full px-3 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-daun",
                  aktif
                    ? "bg-daun-muda text-daun-tua"
                    : "text-muted-foreground hover:bg-kertas hover:text-daun-tua",
                  item.ke === "/" && "hidden sm:inline-flex",
                );
              }}
            >
              {item.ke === "/daftar-isi" ? (
                <>
                  <span className="sm:hidden">Isi</span>
                  <span className="hidden sm:inline">Daftar Isi</span>
                </>
              ) : (
                item.label
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
