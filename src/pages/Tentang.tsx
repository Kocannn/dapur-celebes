import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  AtSign,
  ChevronRight,
  List,
  MessageCircle,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useDataEbook } from "@/lib/data-context";
import { useMetaHalaman } from "@/lib/useMetaHalaman";
import { cn } from "@/lib/utils";

export function Tentang() {
  const { site } = useDataEbook();
  useMetaHalaman(`Tentang — ${site.judul}`, site.tentang.alasanEbook);
  const gambarHampers = site.gambarSampul ?? "/ilustrasi/sampul.svg";
  const { cookies, gulaSemut, ringkasan } = site.tentang.isiHampers;
  const whatsapp = site.kontak.whatsapp.trim();
  const instagram = site.kontak.instagram.trim();
  const adaWhatsapp = whatsapp !== "";
  const adaInstagram = instagram !== "";

  const tautanInstagram = instagram.startsWith("http")
    ? instagram
    : `https://instagram.com/${instagram.replace(/^@/, "")}`;

  return (
    <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
      <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-14 lg:py-16">
        <div className="min-w-0 space-y-12">
          <section id="cerita" className="scroll-mt-24 space-y-5">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-emas" aria-hidden="true" />
              <p className="eyebrow">Tentang hampers</p>
            </div>

            <h1 className="font-display text-4xl font-semibold tracking-[-0.03em] text-daun-tua sm:text-5xl">
              {site.namaProyek}
            </h1>

            <p className="max-w-2xl text-base leading-7 text-tinta/70 sm:text-lg sm:leading-8">
              {site.deskripsiSitus}
            </p>

            <figure className="overflow-hidden rounded-4xl border border-border bg-daun-muda shadow-[0_30px_60px_-40px_rgba(39,59,46,0.55)]">
              <img
                src={gambarHampers}
                alt={`Ilustrasi ${site.namaProyek}`}
                width={800}
                height={450}
                className="aspect-video max-h-105 w-full object-cover"
              />
            </figure>

            <div className="max-w-[70ch] space-y-4 text-base leading-8 text-tinta/80">
              {site.tentang.cerita.map((paragraf, idx) => (
                <p key={idx}>{paragraf}</p>
              ))}
            </div>
          </section>

          <section id="isi-hampers" className="scroll-mt-24 space-y-5">
            <div className="space-y-2">
              <p className="eyebrow">Isi hampers</p>
              <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-daun-tua sm:text-4xl">
                Isi 1 Paket Hampers
              </h2>
              <p className="max-w-2xl text-base leading-7 text-tinta/70">
                {ringkasan}
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <article className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-border bg-kertas">
                <div className="relative aspect-2/1 overflow-hidden bg-daun-muda">
                  <img
                    src={cookies.gambar}
                    alt={`Ilustrasi sementara pilihan cookies ${cookies.pilihan.join(
                      " atau ",
                    )}`}
                    width={800}
                    height={400}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  {cookies.catatanGambar && (
                    <span className="absolute top-4 left-4 rounded-full border border-krim/40 bg-krim/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-daun-tua backdrop-blur-sm">
                      {cookies.catatanGambar}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
                  <p className="eyebrow">Cookies</p>
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-daun-tua">
                    {cookies.judul}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {cookies.pilihan.map((pilihan) => (
                      <span
                        key={pilihan}
                        className="rounded-full border border-daun/15 bg-daun-muda px-3 py-1 text-xs font-semibold text-daun-tua"
                      >
                        {pilihan}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm leading-7 text-tinta/70">
                    {site.tentang.bagea}
                  </p>
                </div>
              </article>

              <article className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-border bg-kertas">
                <div className="grid grid-cols-2 gap-px bg-border">
                  {gulaSemut.varian.map((varian) => (
                    <figure
                      key={varian.nama}
                      className="relative aspect-square overflow-hidden bg-daun-muda"
                    >
                      <img
                        src={varian.gambar}
                        alt={`Gula semut varian ${varian.nama}`}
                        width={600}
                        height={600}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-tinta/75 via-tinta/20 to-transparent p-3 pt-10 text-xs font-semibold uppercase tracking-[0.16em] text-krim">
                        {varian.nama}
                      </figcaption>
                    </figure>
                  ))}
                </div>

                <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
                  <p className="eyebrow">Gula semut</p>
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-daun-tua">
                    {gulaSemut.judul}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {gulaSemut.varian.map((varian) => (
                      <span
                        key={varian.nama}
                        className="rounded-full border border-emas/25 bg-emas/10 px-3 py-1 text-xs font-semibold text-[#6e5523]"
                      >
                        1&times; {varian.nama}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm leading-7 text-tinta/70">
                    {site.tentang.gulaSemut}
                  </p>
                </div>
              </article>
            </div>

            <div className="rounded-[1.75rem] border border-border bg-kertas p-6 sm:p-7">
              <p className="eyebrow">Catatan proyek</p>
              <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-daun-tua">
                Mengapa ebook ini dibuat
              </h3>
              <p className="mt-3 max-w-[70ch] text-base leading-7 text-tinta/75">
                {site.tentang.alasanEbook}
              </p>
            </div>
          </section>

          <section id="kontak" className="scroll-mt-24">
            <div className="relative overflow-hidden rounded-4xl bg-daun p-7 text-krim sm:p-9">
              <div
                aria-hidden="true"
                className="absolute -top-20 -right-16 size-56 rounded-full border border-krim/15"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-24 -left-12 size-64 rounded-full border border-krim/10"
              />

              <div className="relative space-y-4">
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-krim/40" aria-hidden="true" />
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-krim/80">
                    Pemesanan kembali
                  </p>
                </div>

                <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-krim sm:text-4xl">
                  Hubungi pengelola
                </h2>

                <p className="max-w-xl text-sm leading-7 text-krim/80 sm:text-base">
                  {site.tentang.caraPesan}
                </p>

                {(adaWhatsapp || adaInstagram) && (
                  <div className="flex flex-wrap gap-3 pt-1">
                    {adaWhatsapp && (
                      <a
                        href={`https://wa.me/${whatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-krim px-5 text-sm font-semibold text-daun-tua transition-colors hover:bg-krim/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-krim"
                      >
                        <MessageCircle className="size-4" aria-hidden="true" />
                        WhatsApp
                      </a>
                    )}
                    {adaInstagram && (
                      <a
                        href={tautanInstagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-krim/30 px-5 text-sm font-semibold text-krim transition-colors hover:bg-krim hover:text-daun-tua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-krim"
                      >
                        <AtSign className="size-4" aria-hidden="true" />
                        Instagram
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          <section
            aria-label="Penutup"
            className="rounded-4xl border border-border bg-kertas p-8 text-center sm:p-10"
          >
            <p className="mx-auto max-w-xl font-display text-2xl font-semibold leading-snug text-daun-tua sm:text-3xl">
              {site.tentang.terimaKasih}
            </p>
            <div className="mt-5">
              <Link
                to="/daftar-isi"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "min-h-11 gap-2 px-5 font-semibold",
                )}
              >
                <List className="size-4" aria-hidden="true" />
                Kembali ke Daftar Isi
              </Link>
            </div>
          </section>
        </div>

        <aside className="hidden space-y-5 lg:sticky lg:top-24 lg:block lg:self-start">
          <nav
            aria-label="Isi halaman"
            className="rounded-[1.75rem] border border-border bg-kertas p-5"
          >
            <p className="eyebrow">Isi halaman</p>
            <ul className="mt-3 space-y-1">
              <li>
                <a
                  href="#cerita"
                  className="group flex min-h-10 items-center justify-between gap-2 rounded-xl px-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-daun-muda/50 hover:text-daun-tua"
                >
                  Cerita proyek
                  <ChevronRight
                    className="size-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </li>
              <li>
                <a
                  href="#isi-hampers"
                  className="group flex min-h-10 items-center justify-between gap-2 rounded-xl px-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-daun-muda/50 hover:text-daun-tua"
                >
                  Isi hampers
                  <ChevronRight
                    className="size-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </li>
              <li>
                <a
                  href="#kontak"
                  className="group flex min-h-10 items-center justify-between gap-2 rounded-xl px-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-daun-muda/50 hover:text-daun-tua"
                >
                  Kontak
                  <ChevronRight
                    className="size-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </li>
            </ul>
          </nav>

          <section className="rounded-[1.75rem] border border-border bg-kertas p-5">
            <p className="eyebrow">Sekilas</p>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Ebook</dt>
                <dd className="text-right font-semibold text-daun-tua">
                  {site.judul}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Proyek</dt>
                <dd className="text-right font-semibold text-daun-tua">
                  {site.namaProyek}
                </dd>
              </div>
            </dl>
          </section>

          <Link
            to="/daftar-isi"
            className="group flex items-center justify-between gap-3 rounded-[1.75rem] border border-border bg-kertas p-5 text-sm font-semibold text-daun-tua transition-colors hover:border-daun/25 hover:bg-daun-muda/30"
          >
            Jelajahi resep
            <ArrowUpRight
              className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </aside>
      </div>
    </div>
  );
}
