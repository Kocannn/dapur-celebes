import { useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, Leaf } from "lucide-react";
import { KartuResep } from "@/components/KartuResep";
import { TombolBagikan } from "@/components/TombolBagikan";
import { buttonVariants } from "@/components/ui/button";
import { useDataEbook } from "@/lib/data-context";
import { useMetaHalaman } from "@/lib/useMetaHalaman";
import { cn } from "@/lib/utils";

const QUERY_4_KOLOM = "(min-width: 1680px)";
const QUERY_3_KOLOM = "(min-width: 1280px)";

function hitungJumlahCuplikan(): number {
  if (typeof window === "undefined") return 3;
  if (window.matchMedia(QUERY_4_KOLOM).matches) return 4;
  if (window.matchMedia(QUERY_3_KOLOM).matches) return 3;
  return 2;
}

function langgananBreakpoint(onChange: () => void): () => void {
  const mql4 = window.matchMedia(QUERY_4_KOLOM);
  const mql3 = window.matchMedia(QUERY_3_KOLOM);
  mql4.addEventListener("change", onChange);
  mql3.addEventListener("change", onChange);
  return () => {
    mql4.removeEventListener("change", onChange);
    mql3.removeEventListener("change", onChange);
  };
}

function useJumlahCuplikan(): number {
  return useSyncExternalStore(
    langgananBreakpoint,
    hitungJumlahCuplikan,
    () => 3,
  );
}

export function Sampul() {
  const { daftarResep, site } = useDataEbook();
  useMetaHalaman(site.judul, site.deskripsiSitus);

  const jumlahResep = daftarResep.length;
  const jumlahAsal = new Set(daftarResep.map((r) => r.asal)).size;
  const jumlahKategori = new Set(daftarResep.map((r) => r.kategori)).size;
  const jumlahCuplikan = useJumlahCuplikan();
  const cuplikan = daftarResep
    .map((resep, idx) => ({ resep, nomor: idx + 1 }))
    .reverse()
    .slice(0, jumlahCuplikan);
  const gambarSampul = site.gambarSampul ?? "/ilustrasi/sampul.svg";

  return (
    <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
      <div className="grid gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16 lg:py-16">
        <div className="min-w-0 space-y-16 sm:space-y-20">
          <section
            aria-labelledby="judul-sampul"
            className="grid items-center gap-10 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12"
          >
            <div className="space-y-7">
              <div className="flex items-center gap-3">
                <span className="h-px w-10 bg-emas" aria-hidden="true" />
                <span className="eyebrow">Ebook Resep</span>
              </div>

              <div className="space-y-4">
                <h1
                  id="judul-sampul"
                  className="text-balance font-display text-[clamp(2.5rem,4.5vw,3.75rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-daun-tua"
                >
                  {site.judul}
                </h1>
                <p className="max-w-xl text-pretty text-base leading-7 text-tinta/75 sm:text-lg sm:leading-8">
                  {site.subjudul}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/daftar-isi"
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "group min-h-12 gap-2 px-6 text-sm font-semibold shadow-[0_14px_30px_-16px_rgba(39,59,46,0.8)]",
                  )}
                >
                  <BookOpen className="size-4" aria-hidden="true" />
                  Mulai Membaca
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
                <TombolBagikan
                  judul={site.judul}
                  teks={site.subjudul}
                  label="Bagikan ebook"
                  variant="outline"
                />
              </div>

              <dl className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border pt-5 text-sm lg:hidden">
                <div className="flex items-baseline gap-2">
                  <dt className="text-muted-foreground">Resep</dt>
                  <dd className="font-display text-xl font-semibold text-daun-tua">
                    {jumlahResep}
                  </dd>
                </div>
                <div className="h-4 w-px bg-border" aria-hidden="true" />
                <div className="flex items-baseline gap-2">
                  <dt className="text-muted-foreground">Daerah</dt>
                  <dd className="font-display text-xl font-semibold text-daun-tua">
                    {jumlahAsal}
                  </dd>
                </div>
                <div className="h-4 w-px bg-border" aria-hidden="true" />
                <div className="flex items-baseline gap-2">
                  <dt className="text-muted-foreground">Kategori</dt>
                  <dd className="font-display text-xl font-semibold text-daun-tua">
                    {jumlahKategori}
                  </dd>
                </div>
              </dl>

              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Leaf className="size-3.5 text-daun" aria-hidden="true" />
                {site.namaProyek}
              </p>
            </div>

            <figure className="relative mx-auto w-full max-w-90 lg:max-w-95">
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-3 translate-y-3 rounded-4xl bg-daun/10"
              />
              <div className="relative overflow-hidden rounded-4xl border border-white/70 bg-kertas p-2 shadow-[0_35px_70px_-35px_rgba(39,59,46,0.55)]">
                <img
                  src={gambarSampul}
                  alt={`Ilustrasi sampul ${site.judul}`}
                  width={768}
                  height={1024}
                  className="aspect-3/4 w-full rounded-[1.55rem] object-cover"
                />
              </div>
            </figure>
          </section>

          <section aria-labelledby="cuplikan-resep" className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
              <div className="space-y-2">
                <p className="eyebrow">Terbaru dari dapur</p>
                <h2
                  id="cuplikan-resep"
                  className="font-display text-3xl font-semibold tracking-[-0.02em] text-daun-tua sm:text-4xl"
                >
                  Cuplikan Resep
                </h2>
              </div>
              <Link
                to="/daftar-isi"
                className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-daun underline-offset-4 hover:underline"
              >
                Lihat semua resep
                <ArrowUpRight
                  className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3 min-[1680px]:grid-cols-4">
              {cuplikan.map(({ resep, nomor }) => (
                <KartuResep key={resep.id} resep={resep} nomor={nomor} />
              ))}
            </div>

            {cuplikan.length === 0 && (
              <p className="rounded-2xl border border-dashed border-border bg-kertas p-6 text-center text-sm text-muted-foreground">
                Belum ada resep yang dapat ditampilkan.
              </p>
            )}
          </section>

          <section
            aria-labelledby="ajakan-tentang"
            className="relative overflow-hidden rounded-4xl bg-daun p-7 text-krim sm:p-10"
          >
            <div
              aria-hidden="true"
              className="absolute -top-20 -right-16 size-56 rounded-full border border-krim/15"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-24 -left-12 size-64 rounded-full border border-krim/10"
            />
            <div className="relative max-w-2xl space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-krim/40" aria-hidden="true" />
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-krim/80">
                  Tentang hampers
                </p>
              </div>
              <h2
                id="ajakan-tentang"
                className="text-balance font-display text-3xl font-semibold tracking-[-0.02em] text-krim sm:text-4xl"
              >
                Cerita di balik hampers
              </h2>
              <p className="max-w-xl text-pretty text-sm leading-7 text-krim/80 sm:text-base">
                Kenali pilihan cookies Baruasa atau Bagea Kacang, dua varian
                gula semut Original dan Jahe, serta kisah proyek sosial yang
                menghadirkan ebook pendamping ini.
              </p>
              <Link
                to="/tentang"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-krim/30 px-5 text-sm font-semibold text-krim transition-colors hover:bg-krim hover:text-daun-tua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-krim"
              >
                Baca selengkapnya
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <section className="hidden rounded-[1.75rem] border border-border bg-kertas p-6 shadow-[0_20px_50px_-35px_rgba(39,59,46,0.5)] lg:block">
            <p className="eyebrow">Di dalam ebook</p>
            <dl className="mt-4 divide-y divide-border">
              <div className="flex items-baseline justify-between gap-4 py-3 first:pt-0">
                <dt className="text-sm text-muted-foreground">Resep</dt>
                <dd className="font-display text-3xl font-semibold leading-none text-daun-tua">
                  {jumlahResep}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-sm text-muted-foreground">Daerah asal</dt>
                <dd className="font-display text-3xl font-semibold leading-none text-daun-tua">
                  {jumlahAsal}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3 last:pb-0">
                <dt className="text-sm text-muted-foreground">Kategori</dt>
                <dd className="font-display text-3xl font-semibold leading-none text-daun-tua">
                  {jumlahKategori}
                </dd>
              </div>
            </dl>
          </section>

          <nav
            aria-label="Jelajahi ebook"
            className="rounded-[1.75rem] border border-border bg-kertas p-6"
          >
            <p className="eyebrow">Jelajahi</p>
            <ul className="mt-3 space-y-1">
              <li>
                <Link
                  to="/daftar-isi"
                  className="group flex min-h-11 items-center justify-between gap-3 rounded-xl px-2 text-sm font-semibold text-daun-tua transition-colors hover:bg-daun-muda/60 hover:text-daun"
                >
                  Daftar Isi
                  <ArrowUpRight
                    className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
              <li>
                <Link
                  to="/tentang"
                  className="group flex min-h-11 items-center justify-between gap-3 rounded-xl px-2 text-sm font-semibold text-daun-tua transition-colors hover:bg-daun-muda/60 hover:text-daun"
                >
                  Tentang Proyek
                  <ArrowUpRight
                    className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            </ul>
          </nav>

          <section className="rounded-[1.75rem] border border-emas/25 bg-emas/10 p-6">
            <p className="font-display text-lg font-semibold text-daun-tua">
              Pendamping hampers
            </p>
            <p className="mt-2 text-sm leading-6 text-tinta/70">
              Setiap resep dirancang untuk melanjutkan cerita pangan lokal
              setelah hampers dibuka.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
