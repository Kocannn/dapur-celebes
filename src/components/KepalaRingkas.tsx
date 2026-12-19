import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useDataEbook } from "@/lib/data-context";
import { cn } from "@/lib/utils";

const NAVIGASI = [
  { ke: "/", label: "Beranda", akhir: true },
  { ke: "/daftar-isi", label: "Daftar Isi" },
  { ke: "/kirim-resep", label: "Kirim Resep" },
  { ke: "/tentang", label: "Tentang" },
] as const;

function adalahAktif(ke: string, pathname: string) {
  if (ke === "/daftar-isi") {
    return pathname === "/daftar-isi" || pathname.startsWith("/resep");
  }

  return pathname === ke;
}

const LOGO_KOMUNITAS = [
  { src: "/images/logo-floin.png", alt: "Floin Hub", kotak: true },
  { src: "/images/logo-isra.png", alt: "Isra", kotak: false },
  { src: "/images/logo-ranger.png", alt: "Ranger Market", kotak: true },
] as const;

export function KepalaRingkas() {
  const { site } = useDataEbook();
  const { pathname } = useLocation();
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");

    function tutupDiDesktop(event: MediaQueryListEvent) {
      if (event.matches) {
        setMenuTerbuka(false);
      }
    }

    media.addEventListener("change", tutupDiDesktop);
    return () => media.removeEventListener("change", tutupDiDesktop);
  }, []);

  useEffect(() => {
    if (!menuTerbuka) return;

    function tutupDenganEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuTerbuka(false);
      }
    }

    window.addEventListener("keydown", tutupDenganEscape);
    return () => window.removeEventListener("keydown", tutupDenganEscape);
  }, [menuTerbuka]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-krim/85 backdrop-blur-md">
      <div className="flex h-16 w-full items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <Link
          to="/"
          aria-label={`${site.judul} — beranda kolaborasi Floin Hub, Isra, dan Ranger Market`}
          onClick={() => setMenuTerbuka(false)}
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
          className="hidden shrink-0 items-center gap-1 md:flex"
        >
          {NAVIGASI.map((item) => {
            const aktif = adalahAktif(item.ke, pathname);

            return (
              <NavLink
                key={item.ke}
                to={item.ke}
                end={"akhir" in item ? item.akhir : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-full px-3 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-daun",
                  aktif
                    ? "bg-daun-muda text-daun-tua"
                    : "text-muted-foreground hover:bg-kertas hover:text-daun-tua",
                )}
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <button
          type="button"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border/80 bg-kertas text-daun-tua shadow-sm transition-colors hover:bg-daun-muda focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-daun md:hidden"
          aria-expanded={menuTerbuka}
          aria-controls="menu-utama-seluler"
          aria-label={
            menuTerbuka ? "Tutup menu navigasi" : "Buka menu navigasi"
          }
          onClick={() => setMenuTerbuka((terbuka) => !terbuka)}
        >
          {menuTerbuka ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {menuTerbuka && (
        <div
          id="menu-utama-seluler"
          className="absolute inset-x-0 top-full border-b border-border/80 bg-kertas/95 shadow-[0_24px_60px_-40px_rgba(39,59,46,0.55)] backdrop-blur-md md:hidden"
        >
          <nav
            aria-label="Navigasi utama seluler"
            className="grid gap-1 px-5 py-4 sm:px-8"
          >
            {NAVIGASI.map((item) => {
              const aktif = adalahAktif(item.ke, pathname);

              return (
                <NavLink
                  key={item.ke}
                  to={item.ke}
                  end={"akhir" in item ? item.akhir : undefined}
                  onClick={() => setMenuTerbuka(false)}
                  className={cn(
                    "flex min-h-12 items-center justify-between rounded-xl px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-daun",
                    aktif
                      ? "bg-daun-muda text-daun-tua"
                      : "text-muted-foreground hover:bg-krim hover:text-daun-tua",
                  )}
                >
                  <span>{item.label}</span>
                  {aktif && (
                    <span
                      className="size-1.5 rounded-full bg-daun"
                      aria-hidden="true"
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
