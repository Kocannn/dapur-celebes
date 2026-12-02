import { useParams } from 'react-router-dom'
import { Clock, Users } from 'lucide-react'
import { ChecklistBahan } from '@/components/ChecklistBahan'
import { LangkahResep } from '@/components/LangkahResep'
import { NavigasiResep } from '@/components/NavigasiResep'
import { PemisahOrnamen } from '@/components/PemisahOrnamen'
import { TombolBagikan } from '@/components/TombolBagikan'
import { Badge } from '@/components/ui/badge'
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
  const adaInfoMeta = resep.waktuMenit !== null || resep.porsi !== null

  return (
    <article className="mx-auto max-w-[680px] space-y-6 px-4 py-6 sm:py-8">
      <div className="overflow-hidden rounded-2xl border border-border bg-secondary">
        <img
          src={sumberGambar}
          alt={teksAlt}
          width={640}
          height={360}
          className="aspect-[16/9] w-full object-cover"
        />
      </div>

      <header className="space-y-3">
        <p className="text-xs font-semibold tracking-[0.16em] text-aren uppercase">
          Resep {nomorTeks}
        </p>

        <h1 className="font-display text-[28px] font-semibold leading-tight text-aren sm:text-[32px]">
          {resep.judul}
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={WARNA_KATEGORI[resep.kategori]}>
            {resep.kategori}
          </Badge>
          <Badge
            variant="outline"
            className="border-border bg-secondary/60 text-tinta"
          >
            {resep.asal}
          </Badge>
        </div>

        <p className="text-base leading-[1.6] text-tinta/90">
          {resep.deskripsi}
        </p>

        {adaInfoMeta && (
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card px-4 py-3 text-sm text-tinta">
            {resep.waktuMenit !== null && (
              <div className="inline-flex items-center gap-2">
                <Clock className="size-4 text-aren" aria-hidden="true" />
                <span>{resep.waktuMenit} menit</span>
              </div>
            )}
            {resep.porsi !== null && (
              <div className="inline-flex items-center gap-2">
                <Users className="size-4 text-aren" aria-hidden="true" />
                <span>{resep.porsi}</span>
              </div>
            )}
          </div>
        )}

        <div className="pt-1">
          <TombolBagikan
            judul={resep.judul}
            teks={resep.deskripsi}
            label="Bagikan resep"
          />
        </div>
      </header>

      <PemisahOrnamen />

      <section aria-labelledby="judul-bahan" className="space-y-3">
        <h2
          id="judul-bahan"
          className="font-display text-xl font-semibold text-aren"
        >
          Bahan
        </h2>
        <ChecklistBahan
          key={resep.id}
          resepId={resep.id}
          bahan={resep.bahan}
        />
      </section>

      <PemisahOrnamen />

      <section aria-labelledby="judul-langkah" className="space-y-4">
        <h2
          id="judul-langkah"
          className="font-display text-xl font-semibold text-aren"
        >
          Cara Membuat
        </h2>

        {resep.statusKonten === 'perlu-konfirmasi' && (
          <p className="rounded-lg border border-emas/60 bg-emas/15 px-3.5 py-2.5 text-xs leading-relaxed text-tinta">
            Teks langkah ini sementara dan akan disesuaikan dengan sumber asli.
          </p>
        )}

        <LangkahResep langkah={resep.langkah} />
      </section>

      {resep.tips.length > 0 && (
        <section
          aria-labelledby="judul-tips"
          className="rounded-xl border border-kelor/35 bg-kelor/10 p-4"
        >
          <h2
            id="judul-tips"
            className="font-display text-lg font-semibold text-kelor"
          >
            Tips
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-tinta">
            {resep.tips.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </section>
      )}

      {resep.sumber.length > 0 && (
        <section
          aria-labelledby="judul-sumber"
          className="border-t border-border pt-4 text-sm text-muted-foreground"
        >
          <h2 id="judul-sumber" className="font-semibold text-tinta">
            Sumber Referensi
          </h2>
          <ul className="mt-1.5 space-y-1">
            {resep.sumber.map((ref, idx) => (
              <li key={idx}>
                {ref.url ? (
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-aren underline underline-offset-4 hover:text-tinta"
                  >
                    {ref.label}
                  </a>
                ) : (
                  <span>{ref.label}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex justify-start pt-1">
        <TombolBagikan
          judul={resep.judul}
          teks={resep.deskripsi}
          label="Bagikan resep ini"
        />
      </div>

      <PemisahOrnamen />

      <NavigasiResep sebelumnya={sebelumnya} berikutnya={berikutnya} />
    </article>
  )
}
