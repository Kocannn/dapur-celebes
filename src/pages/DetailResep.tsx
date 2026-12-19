import { Link, useParams } from 'react-router-dom'
import {
  ChevronRight,
  Clock,
  Lightbulb,
  List,
  MapPin,
  User,
  Users,
} from 'lucide-react'
import { ChecklistBahan } from '@/components/ChecklistBahan'
import { LangkahResep } from '@/components/LangkahResep'
import { NavigasiResep } from '@/components/NavigasiResep'
import { PanelKelolaKontribusi } from '@/components/PanelKelolaKontribusi'
import { TombolBagikan } from '@/components/TombolBagikan'
import { Badge } from '@/components/ui/badge'
import { bolehDimodifikasiPengunjung } from '@/lib/aturan-kontribusi'
import { useDataEbook } from '@/lib/data-context'
import { WARNA_KATEGORI } from '@/lib/kategori'
import { useMetaHalaman } from '@/lib/useMetaHalaman'
import { TidakDitemukan } from '@/pages/TidakDitemukan'

export function DetailResep() {
  const { id } = useParams<{ id: string }>()
  const { semuaResep, daftarResep, site } = useDataEbook()

  const entriMentah = semuaResep.find((item) => item.id === id)
  const indeksTerbit =
    entriMentah && entriMentah.statusKonten !== 'belum-lengkap'
      ? daftarResep.findIndex((item) => item.id === entriMentah.id)
      : -1
  const resepAktif = indeksTerbit !== -1 ? daftarResep[indeksTerbit] : null

  const judulMeta = resepAktif
    ? `${resepAktif.judul} — ${site.judul}`
    : entriMentah?.statusKonten === 'belum-lengkap'
      ? `Resep belum tersedia — ${site.judul}`
      : `Halaman tidak ditemukan — ${site.judul}`
  const deskripsiMeta = resepAktif
    ? resepAktif.deskripsi
    : entriMentah?.statusKonten === 'belum-lengkap'
      ? 'Isi resep ini sedang dilengkapi dan belum dapat dibaca saat ini.'
      : 'Alamat resep yang Anda buka tidak tersedia.'

  useMetaHalaman(judulMeta, deskripsiMeta)

  if (!entriMentah) {
    return <TidakDitemukan />
  }

  if (entriMentah.statusKonten === 'belum-lengkap') {
    return (
      <TidakDitemukan
        judul="Resep belum tersedia"
        pesan="Isi resep ini sedang dilengkapi dan belum dapat dibaca saat ini."
        kode="Segera hadir"
      />
    )
  }

  if (!resepAktif) {
    return <TidakDitemukan />
  }

  const resep = resepAktif
  const nomorTeks = String(indeksTerbit + 1).padStart(2, '0')
  const sebelumnya = indeksTerbit > 0 ? daftarResep[indeksTerbit - 1] : null
  const berikutnya =
    indeksTerbit < daftarResep.length - 1 ? daftarResep[indeksTerbit + 1] : null
  const sumberGambar = resep.gambar ?? '/ilustrasi/pola.svg'
  const teksAlt = resep.gambar
    ? `Foto hidangan ${resep.judul}`
    : `Ilustrasi pengganti untuk resep ${resep.judul}`

  const daftarToc = [
    ...(resep.bahan.length > 0 ? [{ id: 'bahan', label: 'Bahan' }] : []),
    ...(resep.langkah.length > 0
      ? [{ id: 'langkah', label: 'Cara Membuat' }]
      : []),
    ...(resep.tips.length > 0 ? [{ id: 'tips', label: 'Tips' }] : []),
    ...(resep.sumber.length > 0 ? [{ id: 'sumber', label: 'Sumber' }] : []),
  ]

  return (
    <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
      <div className="grid gap-8 py-8 sm:py-10 lg:grid-cols-[1fr_340px] lg:gap-12 lg:py-16 xl:grid-cols-[1fr_380px]">
        <article className="min-w-0 space-y-10 sm:space-y-12">
          <figure className="relative overflow-hidden rounded-[2rem] border border-border bg-daun-muda shadow-[0_30px_60px_-40px_rgba(39,59,46,0.55)]">
            <img
              src={sumberGambar}
              alt={teksAlt}
              width={800}
              height={450}
              className="aspect-[16/9] max-h-[520px] w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-tinta/50 via-tinta/5 to-transparent"
            />
            <figcaption className="absolute bottom-4 left-4 rounded-full border border-krim/30 bg-krim/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-daun-tua backdrop-blur-sm">
              Resep {nomorTeks}
            </figcaption>
          </figure>

          <header className="space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <p className="eyebrow">Resep {nomorTeks}</p>
                <h1 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-daun-tua sm:text-5xl">
                  {resep.judul}
                </h1>
              </div>
              <div className="hidden shrink-0 sm:block">
                <TombolBagikan
                  judul={resep.judul}
                  teks={resep.deskripsi}
                  label="Bagikan"
                />
              </div>
            </div>

            <p className="max-w-2xl text-base leading-7 text-tinta/75 sm:text-lg sm:leading-8">
              {resep.deskripsi}
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <Badge
                variant="outline"
                className={WARNA_KATEGORI[resep.kategori]}
              >
                {resep.kategori}
              </Badge>
              <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="size-4 text-daun" aria-hidden="true" />
                {resep.asal}
              </span>
              {resep.waktuMenit !== null && (
                <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock className="size-4 text-daun" aria-hidden="true" />
                  {resep.waktuMenit} menit
                </span>
              )}
              {resep.porsi !== null && (
                <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Users className="size-4 text-daun" aria-hidden="true" />
                  {resep.porsi}
                </span>
              )}
              {resep.kontributor && (
                <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <User className="size-4 text-daun" aria-hidden="true" />
                  Dikirim oleh {resep.kontributor.nama}
                </span>
              )}
            </div>

            <div className="sm:hidden">
              <TombolBagikan
                judul={resep.judul}
                teks={resep.deskripsi}
                label="Bagikan resep"
              />
            </div>
          </header>

          {daftarToc.length > 0 && (
            <nav aria-label="Dalam resep ini" className="lg:hidden">
              <p className="eyebrow">Dalam resep ini</p>
              <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {daftarToc.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border bg-kertas px-4 text-sm font-semibold text-daun-tua transition-colors hover:border-daun/30 hover:text-daun"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </nav>
          )}

          <section
            id="bahan"
            aria-labelledby="judul-bahan"
            className="scroll-mt-24 space-y-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-3">
              <div className="space-y-1">
                <p className="eyebrow">Persiapan</p>
                <h2
                  id="judul-bahan"
                  className="font-display text-2xl font-semibold tracking-[-0.02em] text-daun-tua sm:text-3xl"
                >
                  Bahan
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">
                {resep.bahan.length} item
              </p>
            </div>
            <ChecklistBahan
              key={resep.id}
              resepId={resep.id}
              bahan={resep.bahan}
            />
          </section>

          <section
            id="langkah"
            aria-labelledby="judul-langkah"
            className="scroll-mt-24 space-y-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-3">
              <div className="space-y-1">
                <p className="eyebrow">Langkah demi langkah</p>
                <h2
                  id="judul-langkah"
                  className="font-display text-2xl font-semibold tracking-[-0.02em] text-daun-tua sm:text-3xl"
                >
                  Cara Membuat
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">
                {resep.langkah.length} langkah
              </p>
            </div>

            {resep.statusKonten === 'perlu-konfirmasi' && (
              <p className="rounded-2xl border border-emas/40 bg-emas/10 px-4 py-3 text-sm leading-6 text-tinta/80">
                Teks langkah ini sementara dan akan disesuaikan dengan sumber
                asli.
              </p>
            )}

            <LangkahResep langkah={resep.langkah} />
          </section>

          {resep.tips.length > 0 && (
            <section
              id="tips"
              aria-labelledby="judul-tips"
              className="scroll-mt-24"
            >
              <div className="rounded-[1.75rem] border border-kelor/25 bg-kelor/10 p-6 sm:p-7">
                <div className="flex items-center gap-2">
                  <Lightbulb
                    className="size-4 text-kelor"
                    aria-hidden="true"
                  />
                  <h2
                    id="judul-tips"
                    className="font-display text-xl font-semibold text-daun-tua sm:text-2xl"
                  >
                    Tips
                  </h2>
                </div>
                <ul className="mt-3 space-y-2 text-sm leading-7 text-tinta/80">
                  {resep.tips.map((tip, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span
                        className="mt-2.5 size-1.5 shrink-0 rounded-full bg-kelor"
                        aria-hidden="true"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {resep.sumber.length > 0 && (
            <section
              id="sumber"
              aria-labelledby="judul-sumber"
              className="scroll-mt-24 border-t border-border pt-6"
            >
              <p className="eyebrow">Referensi</p>
              <h2
                id="judul-sumber"
                className="mt-1 font-display text-2xl font-semibold text-daun-tua"
              >
                Sumber
              </h2>
              <ul className="mt-3 space-y-2 text-sm leading-6">
                {resep.sumber.map((ref, idx) => (
                  <li key={idx} className="flex gap-2.5">
                    <span
                      className="mt-2.5 size-1.5 shrink-0 rounded-full bg-emas"
                      aria-hidden="true"
                    />
                    {/^https?:\/\//i.test(ref.url) ? (
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-daun underline-offset-4 hover:underline"
                      >
                        {ref.label}
                      </a>
                    ) : (
                      <span className="text-muted-foreground">{ref.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {bolehDimodifikasiPengunjung(resep) && (
            <PanelKelolaKontribusi resep={resep} />
          )}

          <div className="pt-2">
            <NavigasiResep sebelumnya={sebelumnya} berikutnya={berikutnya} />
          </div>
        </article>

        <aside className="hidden space-y-5 lg:sticky lg:top-24 lg:block lg:self-start">
          {daftarToc.length > 0 && (
            <nav
              aria-label="Dalam resep ini"
              className="rounded-[1.75rem] border border-border bg-kertas p-5"
            >
              <p className="eyebrow">Dalam resep ini</p>
              <ul className="mt-3 space-y-1">
                {daftarToc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="group flex min-h-10 items-center justify-between gap-2 rounded-xl px-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-daun-muda/50 hover:text-daun-tua"
                    >
                      {item.label}
                      <ChevronRight
                        className="size-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <section className="rounded-[1.75rem] border border-border bg-kertas p-5">
            <p className="eyebrow">Sekilas</p>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Kategori</dt>
                <dd className="text-right font-semibold text-daun-tua">
                  {resep.kategori}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Asal</dt>
                <dd className="text-right font-semibold text-daun-tua">
                  {resep.asal}
                </dd>
              </div>
              {resep.waktuMenit !== null && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-muted-foreground">Waktu</dt>
                  <dd className="text-right font-semibold text-daun-tua">
                    {resep.waktuMenit} menit
                  </dd>
                </div>
              )}
              {resep.porsi !== null && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-muted-foreground">Porsi</dt>
                  <dd className="text-right font-semibold text-daun-tua">
                    {resep.porsi}
                  </dd>
                </div>
              )}
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Bahan</dt>
                <dd className="text-right font-semibold text-daun-tua">
                  {resep.bahan.length} item
                </dd>
              </div>
            </dl>
          </section>

          <Link
            to="/daftar-isi"
            className="group flex items-center justify-between gap-3 rounded-[1.75rem] border border-border bg-kertas p-5 text-sm font-semibold text-daun-tua transition-colors hover:border-daun/25 hover:bg-daun-muda/30"
          >
            <span className="inline-flex items-center gap-2">
              <List className="size-4" aria-hidden="true" />
              Daftar Isi
            </span>
            <ChevronRight
              className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </aside>
      </div>
    </div>
  )
}
