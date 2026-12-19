import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Plus,
  Send,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import { WidgetTurnstile } from '@/components/WidgetTurnstile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { BATAS, validasiKontribusi } from '@/lib/aturan-kontribusi'
import { useDataEbook } from '@/lib/data-context'
import { kompresFoto, type HasilKompresFoto } from '@/lib/kompresFoto'
import { useMetaHalaman } from '@/lib/useMetaHalaman'
import { KATEGORI, type KategoriResep } from '@/types/resep'

interface BarisSumber {
  label: string
  url: string
}

type StatusKirim = 'siap' | 'mengirim' | 'sukses'

const KELAS_TEXTAREA =
  'w-full rounded-xl border border-input bg-kertas px-3.5 py-2.5 text-sm leading-6 text-tinta placeholder:text-muted-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50'

const KELAS_SELECT =
  'h-11 w-full rounded-xl border border-input bg-kertas px-3.5 text-sm text-tinta transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50'

function formatUkuranKb(byte: number): string {
  return `${Math.max(1, Math.round(byte / 1024))} KB`
}

export function KirimResep() {
  const { site } = useDataEbook()
  useMetaHalaman(
    `Kirim Resep — ${site.judul}`,
    `Bagikan resep kuliner Sulawesi Anda untuk diterbitkan di ${site.judul} setelah ditinjau pengelola.`
  )

  const siteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '').trim()
  const formAktif = siteKey.length > 0

  const waktuMulaiRef = useRef<number>(0)
  const inputFotoRef = useRef<HTMLInputElement>(null)

  const [nama, setNama] = useState('')
  const [judul, setJudul] = useState('')
  const [asal, setAsal] = useState('')
  const [kategori, setKategori] = useState<KategoriResep>(KATEGORI[0])
  const [deskripsi, setDeskripsi] = useState('')
  const [waktuMenit, setWaktuMenit] = useState('')
  const [porsi, setPorsi] = useState('')
  const [bahanTeks, setBahanTeks] = useState('')
  const [langkahTeks, setLangkahTeks] = useState('')
  const [tipsTeks, setTipsTeks] = useState('')
  const [sumber, setSumber] = useState<BarisSumber[]>([])
  const [foto, setFoto] = useState<HasilKompresFoto | null>(null)
  const [sedangKompres, setSedangKompres] = useState(false)
  const [persetujuan, setPersetujuan] = useState(false)
  const [situsWeb, setSitusWeb] = useState('')

  const [tokenTurnstile, setTokenTurnstile] = useState('')
  const [resetTurnstileKey, setResetTurnstileKey] = useState(0)
  const [galatTurnstile, setGalatTurnstile] = useState('')

  const [status, setStatus] = useState<StatusKirim>('siap')
  const [pesanSukses, setPesanSukses] = useState('')
  const [pesanUmum, setPesanUmum] = useState('')
  const [galat, setGalat] = useState<Record<string, string>>({})

  useEffect(() => {
    waktuMulaiRef.current = Date.now()
  }, [])

  useEffect(() => {
    const url = foto?.urlPratinjau
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [foto])

  function hapusFoto() {
    setFoto(null)
    if (inputFotoRef.current) {
      inputFotoRef.current.value = ''
    }
    setGalat((prev) => {
      if (!prev.foto) return prev
      const baru = { ...prev }
      delete baru.foto
      return baru
    })
  }

  async function tanganiPilihFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setSedangKompres(true)
    setGalat((prev) => {
      const baru = { ...prev }
      delete baru.foto
      return baru
    })

    try {
      const hasil = await kompresFoto(file)
      setFoto(hasil)
    } catch (err) {
      setFoto(null)
      if (inputFotoRef.current) inputFotoRef.current.value = ''
      setGalat((prev) => ({
        ...prev,
        foto:
          err instanceof Error
            ? err.message
            : 'Gagal memproses foto. Coba berkas lain.',
      }))
    } finally {
      setSedangKompres(false)
    }
  }

  function tambahSumber() {
    if (sumber.length >= BATAS.SUMBER_MAKS) return
    setSumber((prev) => [...prev, { label: '', url: '' }])
  }

  function ubahSumber(indeks: number, bidang: 'label' | 'url', nilai: string) {
    setSumber((prev) =>
      prev.map((item, i) => (i === indeks ? { ...item, [bidang]: nilai } : item))
    )
  }

  function hapusSumber(indeks: number) {
    setSumber((prev) => prev.filter((_, i) => i !== indeks))
  }

  function resetFormulir() {
    setNama('')
    setJudul('')
    setAsal('')
    setKategori(KATEGORI[0])
    setDeskripsi('')
    setWaktuMenit('')
    setPorsi('')
    setBahanTeks('')
    setLangkahTeks('')
    setTipsTeks('')
    setSumber([])
    hapusFoto()
    setPersetujuan(false)
    setSitusWeb('')
    setTokenTurnstile('')
    setGalatTurnstile('')
    setResetTurnstileKey((k) => k + 1)
    setGalat({})
    setPesanUmum('')
    setPesanSukses('')
    setStatus('siap')
    waktuMulaiRef.current = Date.now()
  }

  async function tanganiKirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!formAktif || status === 'mengirim' || sedangKompres) return

    setPesanUmum('')
    setGalat({})

    const waktuTrim = waktuMenit.trim()
    const waktuNilai = waktuTrim === '' ? null : Number(waktuTrim)

    const bahan = bahanTeks.split('\n')
    const langkah = langkahTeks.split('\n')
    const tips = tipsTeks.trim() === '' ? [] : tipsTeks.split('\n')

    const payloadValidasi = {
      nama,
      judul,
      asal,
      kategori,
      deskripsi,
      waktuMenit: waktuNilai,
      porsi: porsi.trim() === '' ? null : porsi,
      bahan,
      langkah,
      tips,
      sumber,
      persetujuan,
    }

    const hasilCek = validasiKontribusi(payloadValidasi)
    if (!hasilCek.ok) {
      setGalat(hasilCek.galat)
      setPesanUmum('Mohon periksa kembali kolom yang ditandai merah.')
      return
    }

    if (!tokenTurnstile) {
      setGalatTurnstile('Selesaikan verifikasi keamanan terlebih dahulu.')
      return
    }

    setStatus('mengirim')
    try {
      const res = await fetch('/api/kirim-resep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payloadValidasi,
          foto: foto ? { data: foto.data, tipe: foto.tipe } : null,
          situsWeb,
          diisiDalamMs: Date.now() - waktuMulaiRef.current,
          tokenTurnstile,
        }),
      })

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean
        pesan?: string
        galat?: Record<string, string>
      } | null

      if (res.ok && data?.ok) {
        setStatus('sukses')
        setPesanSukses(
          data.pesan ||
            'Terima kasih! Resep Anda sudah diterima dan menunggu persetujuan admin.'
        )
        return
      }

      if (res.status === 422 && data?.galat) {
        setGalat(data.galat)
      }

      setPesanUmum(
        data?.pesan ||
          'Resep belum berhasil dikirim. Silakan coba beberapa saat lagi.'
      )
      setStatus('siap')
    } catch {
      setPesanUmum(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.'
      )
      setStatus('siap')
    } finally {
      setTokenTurnstile('')
      setResetTurnstileKey((k) => k + 1)
    }
  }

  return (
    <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
      <div className="mx-auto max-w-3xl py-10 sm:py-14 lg:py-16">
        <header className="space-y-3">
          <p className="eyebrow">Kontribusi Komunitas</p>
          <h1 className="font-display text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-daun-tua sm:text-5xl">
            Kirim Resep Baru
          </h1>
          <p className="max-w-2xl text-base leading-7 text-tinta/75">
            Punya resep kuliner khas Sulawesi yang ingin dibagikan? Kirim tanpa
            perlu login — pengelola akan meninjau terlebih dahulu sebelum resep
            diterbitkan di ebook.
          </p>
        </header>

        {!formAktif && (
          <div
            role="status"
            className="mt-8 flex items-start gap-3 rounded-2xl border border-emas/40 bg-emas/10 p-5 text-sm leading-6 text-daun-tua"
          >
            <TriangleAlert
              className="mt-0.5 size-5 shrink-0 text-terracotta"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">Form kontribusi belum aktif</p>
              <p className="mt-1 text-tinta/75">
                Pengelola belum mengaktifkan kunci keamanan untuk pengiriman
                resep di situs ini.
              </p>
            </div>
          </div>
        )}

        {status === 'sukses' ? (
          <section
            role="status"
            className="mt-8 space-y-6 rounded-[2rem] border border-daun/25 bg-kertas p-8 text-center shadow-[0_24px_60px_-40px_rgba(39,59,46,0.45)]"
          >
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-daun-muda text-daun">
              <CheckCircle2 className="size-7" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-semibold text-daun-tua">
                Resep Terkirim
              </h2>
              <p className="mx-auto max-w-md text-sm leading-6 text-tinta/75">
                {pesanSukses}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                type="button"
                onClick={resetFormulir}
                className="min-h-11 px-5 font-semibold"
              >
                Kirim resep lain
              </Button>
              <Link
                to="/daftar-isi"
                className="inline-flex min-h-11 items-center rounded-xl border border-border bg-krim px-5 text-sm font-semibold text-daun-tua transition-colors hover:bg-daun-muda/50"
              >
                Kembali ke Daftar Isi
              </Link>
            </div>
          </section>
        ) : (
          <form
            onSubmit={tanganiKirim}
            noValidate
            className="mt-8 space-y-6 rounded-[2rem] border border-border bg-kertas p-6 shadow-[0_24px_60px_-40px_rgba(39,59,46,0.45)] sm:p-8"
          >
            {/* Honeypot anti-bot */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed -left-[9999px] top-auto h-px w-px overflow-hidden opacity-0"
            >
              <label htmlFor="situs-web">Situs web</label>
              <input
                id="situs-web"
                name="situsWeb"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={situsWeb}
                onChange={(e) => setSitusWeb(e.target.value)}
              />
            </div>

            {pesanUmum && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
              >
                <TriangleAlert
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{pesanUmum}</span>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="input-nama"
                  className="text-sm font-semibold text-daun-tua"
                >
                  Nama kontributor <span className="text-destructive">*</span>
                </label>
                <Input
                  id="input-nama"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Mis. Siti Rahma"
                  maxLength={BATAS.NAMA_MAKS}
                  disabled={!formAktif || status === 'mengirim'}
                  aria-invalid={Boolean(galat.nama)}
                  aria-describedby={galat.nama ? 'galat-nama' : undefined}
                  className="h-11 rounded-xl bg-kertas"
                />
                {galat.nama && (
                  <p id="galat-nama" className="text-xs text-destructive">
                    {galat.nama}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="input-asal"
                  className="text-sm font-semibold text-daun-tua"
                >
                  Asal daerah <span className="text-destructive">*</span>
                </label>
                <Input
                  id="input-asal"
                  value={asal}
                  onChange={(e) => setAsal(e.target.value)}
                  placeholder="Mis. Palu, Mandar, Makassar"
                  maxLength={BATAS.ASAL_MAKS}
                  disabled={!formAktif || status === 'mengirim'}
                  aria-invalid={Boolean(galat.asal)}
                  aria-describedby={galat.asal ? 'galat-asal' : undefined}
                  className="h-11 rounded-xl bg-kertas"
                />
                {galat.asal && (
                  <p id="galat-asal" className="text-xs text-destructive">
                    {galat.asal}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="input-judul"
                  className="text-sm font-semibold text-daun-tua"
                >
                  Judul resep <span className="text-destructive">*</span>
                </label>
                <Input
                  id="input-judul"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Mis. Kaledo Khas Palu"
                  maxLength={BATAS.JUDUL_MAKS}
                  disabled={!formAktif || status === 'mengirim'}
                  aria-invalid={Boolean(galat.judul)}
                  aria-describedby={galat.judul ? 'galat-judul' : undefined}
                  className="h-11 rounded-xl bg-kertas"
                />
                {galat.judul && (
                  <p id="galat-judul" className="text-xs text-destructive">
                    {galat.judul}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="input-kategori"
                  className="text-sm font-semibold text-daun-tua"
                >
                  Kategori <span className="text-destructive">*</span>
                </label>
                <select
                  id="input-kategori"
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value as KategoriResep)}
                  disabled={!formAktif || status === 'mengirim'}
                  aria-invalid={Boolean(galat.kategori)}
                  aria-describedby={
                    galat.kategori ? 'galat-kategori' : undefined
                  }
                  className={KELAS_SELECT}
                >
                  {KATEGORI.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                {galat.kategori && (
                  <p id="galat-kategori" className="text-xs text-destructive">
                    {galat.kategori}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="input-deskripsi"
                className="text-sm font-semibold text-daun-tua"
              >
                Deskripsi singkat <span className="text-destructive">*</span>
              </label>
              <textarea
                id="input-deskripsi"
                rows={3}
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Ceritakan singkat 1–2 kalimat tentang cita rasa atau penyajian hidangan ini (minimal 20 karakter)."
                maxLength={BATAS.DESKRIPSI_MAKS}
                disabled={!formAktif || status === 'mengirim'}
                aria-invalid={Boolean(galat.deskripsi)}
                aria-describedby={
                  galat.deskripsi ? 'galat-deskripsi' : undefined
                }
                className={KELAS_TEXTAREA}
              />
              {galat.deskripsi && (
                <p id="galat-deskripsi" className="text-xs text-destructive">
                  {galat.deskripsi}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="input-waktu"
                  className="text-sm font-semibold text-daun-tua"
                >
                  Perkiraan waktu (menit){' '}
                  <span className="font-normal text-muted-foreground">
                    (opsional)
                  </span>
                </label>
                <Input
                  id="input-waktu"
                  type="number"
                  inputMode="numeric"
                  min={BATAS.WAKTU_MIN}
                  max={BATAS.WAKTU_MAKS}
                  value={waktuMenit}
                  onChange={(e) => setWaktuMenit(e.target.value)}
                  placeholder="Mis. 45"
                  disabled={!formAktif || status === 'mengirim'}
                  aria-invalid={Boolean(galat.waktuMenit)}
                  aria-describedby={
                    galat.waktuMenit ? 'galat-waktu' : undefined
                  }
                  className="h-11 rounded-xl bg-kertas"
                />
                {galat.waktuMenit && (
                  <p id="galat-waktu" className="text-xs text-destructive">
                    {galat.waktuMenit}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="input-porsi"
                  className="text-sm font-semibold text-daun-tua"
                >
                  Porsi{' '}
                  <span className="font-normal text-muted-foreground">
                    (opsional)
                  </span>
                </label>
                <Input
                  id="input-porsi"
                  value={porsi}
                  onChange={(e) => setPorsi(e.target.value)}
                  placeholder="Mis. 4 porsi"
                  maxLength={BATAS.PORSI_MAKS}
                  disabled={!formAktif || status === 'mengirim'}
                  aria-invalid={Boolean(galat.porsi)}
                  aria-describedby={galat.porsi ? 'galat-porsi' : undefined}
                  className="h-11 rounded-xl bg-kertas"
                />
                {galat.porsi && (
                  <p id="galat-porsi" className="text-xs text-destructive">
                    {galat.porsi}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="input-bahan"
                className="text-sm font-semibold text-daun-tua"
              >
                Bahan-bahan <span className="text-destructive">*</span>
              </label>
              <p className="text-xs text-muted-foreground">
                Tulis satu bahan per baris (tanpa tautan).
              </p>
              <textarea
                id="input-bahan"
                rows={5}
                value={bahanTeks}
                onChange={(e) => setBahanTeks(e.target.value)}
                placeholder={'250 gram tepung sagu\n125 gram kelapa parut\n1/2 sdt garam'}
                disabled={!formAktif || status === 'mengirim'}
                aria-invalid={Boolean(galat.bahan)}
                aria-describedby={galat.bahan ? 'galat-bahan' : undefined}
                className={KELAS_TEXTAREA}
              />
              {galat.bahan && (
                <p id="galat-bahan" className="text-xs text-destructive">
                  {galat.bahan}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="input-langkah"
                className="text-sm font-semibold text-daun-tua"
              >
                Langkah pembuatan <span className="text-destructive">*</span>
              </label>
              <p className="text-xs text-muted-foreground">
                Tulis satu langkah per baris secara berurutan.
              </p>
              <textarea
                id="input-langkah"
                rows={6}
                value={langkahTeks}
                onChange={(e) => setLangkahTeks(e.target.value)}
                placeholder={
                  'Campur tepung sagu, kelapa parut, dan garam hingga rata.\nPanaskan wajan dengan api kecil lalu panggang adonan hingga matang.'
                }
                disabled={!formAktif || status === 'mengirim'}
                aria-invalid={Boolean(galat.langkah)}
                aria-describedby={galat.langkah ? 'galat-langkah' : undefined}
                className={KELAS_TEXTAREA}
              />
              {galat.langkah && (
                <p id="galat-langkah" className="text-xs text-destructive">
                  {galat.langkah}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="input-tips"
                className="text-sm font-semibold text-daun-tua"
              >
                Tips memasak{' '}
                <span className="font-normal text-muted-foreground">
                  (opsional)
                </span>
              </label>
              <p className="text-xs text-muted-foreground">
                Satu tips per baris, maksimal {BATAS.TIPS_MAKS} baris.
              </p>
              <textarea
                id="input-tips"
                rows={3}
                value={tipsTeks}
                onChange={(e) => setTipsTeks(e.target.value)}
                placeholder="Gunakan api kecil agar bagian luar tidak cepat gosong."
                disabled={!formAktif || status === 'mengirim'}
                aria-invalid={Boolean(galat.tips)}
                aria-describedby={galat.tips ? 'galat-tips' : undefined}
                className={KELAS_TEXTAREA}
              />
              {galat.tips && (
                <p id="galat-tips" className="text-xs text-destructive">
                  {galat.tips}
                </p>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-daun-tua">
                    Sumber / referensi{' '}
                    <span className="font-normal text-muted-foreground">
                      (opsional)
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Maksimal {BATAS.SUMBER_MAKS} sumber. URL wajib diawali{' '}
                    <code>https://</code> jika diisi.
                  </p>
                </div>
                {sumber.length < BATAS.SUMBER_MAKS && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={tambahSumber}
                    disabled={!formAktif || status === 'mengirim'}
                    className="min-h-11 gap-1.5 rounded-xl"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    Tambah
                  </Button>
                )}
              </div>

              {sumber.map((item, idx) => (
                <div
                  key={idx}
                  className="grid gap-2.5 rounded-2xl border border-border bg-krim/50 p-3 sm:grid-cols-[1fr_1fr_auto]"
                >
                  <Input
                    aria-label={`Label sumber ${idx + 1}`}
                    value={item.label}
                    onChange={(e) => ubahSumber(idx, 'label', e.target.value)}
                    placeholder="Nama sumber / buku / keluarga"
                    maxLength={BATAS.SUMBER_LABEL_MAKS}
                    disabled={!formAktif || status === 'mengirim'}
                    className="h-11 rounded-xl bg-kertas"
                  />
                  <Input
                    aria-label={`URL sumber ${idx + 1}`}
                    type="url"
                    value={item.url}
                    onChange={(e) => ubahSumber(idx, 'url', e.target.value)}
                    placeholder="https://... (opsional)"
                    maxLength={BATAS.SUMBER_URL_MAKS}
                    disabled={!formAktif || status === 'mengirim'}
                    className="h-11 rounded-xl bg-kertas"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => hapusSumber(idx)}
                    disabled={!formAktif || status === 'mengirim'}
                    aria-label={`Hapus sumber ${idx + 1}`}
                    className="min-h-11 rounded-xl px-3 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              ))}

              {galat.sumber && (
                <p className="text-xs text-destructive">{galat.sumber}</p>
              )}
            </div>

            <div className="space-y-2.5">
              <label
                htmlFor="input-foto"
                className="text-sm font-semibold text-daun-tua"
              >
                Foto hidangan{' '}
                <span className="font-normal text-muted-foreground">
                  (opsional)
                </span>
              </label>
              <p className="text-xs text-muted-foreground">
                Format JPG, PNG, atau WebP (maks. 10 MB). Foto otomatis
                dikompresi ke WebP dan metadata lokasi dihapus sebelum disimpan.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={inputFotoRef}
                  id="input-foto"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={tanganiPilihFoto}
                  disabled={!formAktif || status === 'mengirim' || sedangKompres}
                  aria-describedby={galat.foto ? 'galat-foto' : undefined}
                  className="block w-full max-w-sm text-sm text-tinta file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-xl file:border file:border-border file:bg-daun-muda/70 file:px-4 file:text-sm file:font-semibold file:text-daun-tua hover:file:bg-daun-muda"
                />
                {sedangKompres && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    Mengompresi foto...
                  </span>
                )}
              </div>

              {foto && (
                <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-krim/50 p-3">
                  <img
                    src={foto.urlPratinjau}
                    alt="Pratinjau foto resep"
                    className="h-24 w-36 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1 space-y-1 text-xs text-muted-foreground">
                    <p className="inline-flex items-center gap-1.5 font-semibold text-daun-tua">
                      <ImagePlus className="size-4 text-daun" aria-hidden="true" />
                      Foto siap dikirim
                    </p>
                    <p>
                      Hasil kompresi: {formatUkuranKb(foto.ukuran)} (
                      {foto.tipe === 'image/webp'
                        ? 'WebP'
                        : 'JPEG → dikonversi WebP di server'}
                      )
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={hapusFoto}
                    disabled={status === 'mengirim'}
                    className="min-h-11 gap-1.5 rounded-xl text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Hapus
                  </Button>
                </div>
              )}

              {galat.foto && (
                <p id="galat-foto" className="text-xs text-destructive">
                  {galat.foto}
                </p>
              )}
            </div>

            <div className="space-y-1.5 rounded-2xl border border-border bg-krim/50 p-4">
              <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-tinta">
                <input
                  type="checkbox"
                  checked={persetujuan}
                  onChange={(e) => setPersetujuan(e.target.checked)}
                  disabled={!formAktif || status === 'mengirim'}
                  aria-invalid={Boolean(galat.persetujuan)}
                  aria-describedby={
                    galat.persetujuan ? 'galat-persetujuan' : undefined
                  }
                  className="mt-1 size-5 shrink-0 accent-daun"
                />
                <span>
                  Saya setuju resep ini dipublikasikan dengan nama saya dan saya
                  berhak membagikan teks maupun foto ini.
                </span>
              </label>
              {galat.persetujuan && (
                <p id="galat-persetujuan" className="text-xs text-destructive">
                  {galat.persetujuan}
                </p>
              )}
            </div>

            {formAktif && (
              <div className="space-y-2">
                <WidgetTurnstile
                  siteKey={siteKey}
                  resetKey={resetTurnstileKey}
                  onToken={(token) => {
                    setTokenTurnstile(token)
                    setGalatTurnstile('')
                  }}
                  onKedaluwarsa={() => {
                    setTokenTurnstile('')
                    setGalatTurnstile(
                      'Verifikasi keamanan kedaluwarsa. Silakan centang ulang.'
                    )
                  }}
                  onGalat={() => {
                    setTokenTurnstile('')
                    setGalatTurnstile(
                      'Gagal memuat verifikasi keamanan. Muat ulang halaman lalu coba lagi.'
                    )
                  }}
                />
                {galatTurnstile && (
                  <p className="text-xs text-destructive">{galatTurnstile}</p>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-xs text-muted-foreground">
                Resep akan muncul di daftar setelah disetujui admin.
              </p>
              <Button
                type="submit"
                disabled={!formAktif || status === 'mengirim' || sedangKompres}
                className="min-h-11 gap-2 px-6 font-semibold"
              >
                {status === 'mengirim' ? (
                  <>
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    Mengirim...
                  </>
                ) : (
                  <>
                    <Send className="size-4" aria-hidden="true" />
                    Kirim Resep
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
