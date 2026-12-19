import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Lock,
  Plus,
  RotateCcw,
  Send,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import { WidgetTurnstile } from '@/components/WidgetTurnstile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  BATAS,
  bolehDimodifikasiPengunjung,
  validasiEditKontribusi,
  type DataEditKontribusi,
  type ModeFotoEdit,
} from '@/lib/aturan-kontribusi'
import { useDataEbook } from '@/lib/data-context'
import { kompresFoto, type HasilKompresFoto } from '@/lib/kompresFoto'
import { useMetaHalaman } from '@/lib/useMetaHalaman'
import { TidakDitemukan } from '@/pages/TidakDitemukan'
import { KATEGORI, type KategoriResep, type Resep } from '@/types/resep'

interface BarisSumber {
  label: string
  url: string
}

const KELAS_TEXTAREA =
  'w-full rounded-xl border border-input bg-kertas px-3.5 py-2.5 text-sm leading-6 text-tinta placeholder:text-muted-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50'

const KELAS_SELECT =
  'h-11 w-full rounded-xl border border-input bg-kertas px-3.5 text-sm text-tinta transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50'

function formatUkuranKb(byte: number): string {
  return `${Math.max(1, Math.round(byte / 1024))} KB`
}

function samaDenganAsli(resep: Resep, data: DataEditKontribusi): boolean {
  if (data.modeFoto !== 'tetap') return false
  return (
    data.nama === (resep.kontributor?.nama ?? '') &&
    data.judul === resep.judul &&
    data.asal === resep.asal &&
    data.kategori === resep.kategori &&
    data.deskripsi === resep.deskripsi &&
    data.waktuMenit === resep.waktuMenit &&
    data.porsi === resep.porsi &&
    JSON.stringify(data.bahan) === JSON.stringify(resep.bahan) &&
    JSON.stringify(data.langkah) === JSON.stringify(resep.langkah) &&
    JSON.stringify(data.tips) === JSON.stringify(resep.tips) &&
    JSON.stringify(data.sumber) === JSON.stringify(resep.sumber)
  )
}

function FormulirEditResep({ resep }: { resep: Resep }) {
  const siteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '').trim()
  const pakaiTurnstile = siteKey.length > 0

  const waktuMulaiRef = useRef<number>(0)
  const inputFotoRef = useRef<HTMLInputElement>(null)

  const [nama, setNama] = useState(resep.kontributor?.nama ?? '')
  const [judul, setJudul] = useState(resep.judul)
  const [asal, setAsal] = useState(resep.asal)
  const [kategori, setKategori] = useState<KategoriResep>(resep.kategori)
  const [deskripsi, setDeskripsi] = useState(resep.deskripsi)
  const [waktuMenit, setWaktuMenit] = useState(
    resep.waktuMenit !== null ? String(resep.waktuMenit) : ''
  )
  const [porsi, setPorsi] = useState(resep.porsi ?? '')
  const [bahanTeks, setBahanTeks] = useState(resep.bahan.join('\n'))
  const [langkahTeks, setLangkahTeks] = useState(resep.langkah.join('\n'))
  const [tipsTeks, setTipsTeks] = useState(resep.tips.join('\n'))
  const [sumber, setSumber] = useState<BarisSumber[]>(
    resep.sumber.map((item) => ({ label: item.label, url: item.url }))
  )

  const [modeFoto, setModeFoto] = useState<ModeFotoEdit>('tetap')
  const [fotoBaru, setFotoBaru] = useState<HasilKompresFoto | null>(null)
  const [sedangKompres, setSedangKompres] = useState(false)

  const [alasan, setAlasan] = useState('')
  const [persetujuan, setPersetujuan] = useState(false)
  const [situsWeb, setSitusWeb] = useState('')

  const [tokenTurnstile, setTokenTurnstile] = useState('')
  const [resetTurnstileKey, setResetTurnstileKey] = useState(0)
  const [galatTurnstile, setGalatTurnstile] = useState('')

  const [status, setStatus] = useState<'siap' | 'mengirim' | 'sukses'>('siap')
  const [pesanSukses, setPesanSukses] = useState('')
  const [pesanUmum, setPesanUmum] = useState('')
  const [galat, setGalat] = useState<Record<string, string>>({})

  useEffect(() => {
    waktuMulaiRef.current = Date.now()
  }, [])

  useEffect(() => {
    const url = fotoBaru?.urlPratinjau
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [fotoBaru])

  function kembalikanFotoSemula() {
    setFotoBaru(null)
    setModeFoto('tetap')
    if (inputFotoRef.current) inputFotoRef.current.value = ''
    setGalat((prev) => {
      if (!prev.foto) return prev
      const baru = { ...prev }
      delete baru.foto
      return baru
    })
  }

  function tandaiHapusFoto() {
    setFotoBaru(null)
    setModeFoto('hapus')
    if (inputFotoRef.current) inputFotoRef.current.value = ''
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
      setFotoBaru(hasil)
      setModeFoto('ganti')
    } catch (err) {
      setFotoBaru(null)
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

  async function tanganiKirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'mengirim' || sedangKompres) return

    setPesanUmum('')
    setGalat({})

    const waktuTrim = waktuMenit.trim()
    const waktuNilai = waktuTrim === '' ? null : Number(waktuTrim)

    const payloadValidasi = {
      id: resep.id,
      nama,
      judul,
      asal,
      kategori,
      deskripsi,
      waktuMenit: waktuNilai,
      porsi: porsi.trim() === '' ? null : porsi,
      bahan: bahanTeks.split('\n'),
      langkah: langkahTeks.split('\n'),
      tips: tipsTeks.trim() === '' ? [] : tipsTeks.split('\n'),
      sumber,
      alasan,
      modeFoto,
      persetujuan,
    }

    const hasilCek = validasiEditKontribusi(payloadValidasi)
    if (!hasilCek.ok) {
      setGalat(hasilCek.galat)
      setPesanUmum(
        hasilCek.galat.umum ||
          'Mohon periksa kembali kolom yang ditandai merah.'
      )
      return
    }

    if (hasilCek.data.modeFoto === 'ganti' && !fotoBaru) {
      setGalat({ foto: 'Unggah foto baru terlebih dahulu.' })
      setPesanUmum('Unggah foto baru terlebih dahulu.')
      return
    }

    if (samaDenganAsli(resep, hasilCek.data)) {
      setPesanUmum('Belum ada perubahan yang dilakukan pada resep ini.')
      return
    }

    if (pakaiTurnstile && !tokenTurnstile) {
      setGalatTurnstile('Selesaikan verifikasi keamanan terlebih dahulu.')
      return
    }

    setStatus('mengirim')
    try {
      const res = await fetch('/api/kirim-resep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aksi: 'edit',
          ...payloadValidasi,
          foto:
            modeFoto === 'ganti' && fotoBaru
              ? { data: fotoBaru.data, tipe: fotoBaru.tipe }
              : null,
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
            'Terima kasih! Usulan perubahan resep menunggu persetujuan admin.'
        )
        return
      }

      if (res.status === 422 && data?.galat) {
        setGalat(data.galat)
      }

      setPesanUmum(
        data?.pesan ||
          'Usulan perubahan belum berhasil dikirim. Silakan coba lagi.'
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

  if (status === 'sukses') {
    return (
      <section
        role="status"
        className="mt-8 space-y-6 rounded-[2rem] border border-daun/25 bg-kertas p-8 text-center shadow-[0_24px_60px_-40px_rgba(39,59,46,0.45)]"
      >
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-daun-muda text-daun">
          <CheckCircle2 className="size-7" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-semibold text-daun-tua">
            Usulan Perubahan Terkirim
          </h2>
          <p className="mx-auto max-w-md text-sm leading-6 text-tinta/75">
            {pesanSukses}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to={`/resep/${resep.id}`}
            className="inline-flex min-h-11 items-center rounded-xl bg-daun px-5 text-sm font-semibold text-krim transition-colors hover:bg-daun-tua"
          >
            Kembali ke Resep
          </Link>
          <Link
            to="/daftar-isi"
            className="inline-flex min-h-11 items-center rounded-xl border border-border bg-krim px-5 text-sm font-semibold text-daun-tua transition-colors hover:bg-daun-muda/50"
          >
            Lihat Daftar Isi
          </Link>
        </div>
      </section>
    )
  }

  return (
    <form
      onSubmit={tanganiKirim}
      noValidate
      className="mt-8 space-y-6 rounded-[2rem] border border-border bg-kertas p-6 shadow-[0_24px_60px_-40px_rgba(39,59,46,0.45)] sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-auto h-px w-px overflow-hidden opacity-0"
      >
        <label htmlFor="edit-situs-web">Situs web</label>
        <input
          id="edit-situs-web"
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

      <div className="space-y-1.5 rounded-2xl border border-emas/35 bg-emas/10 p-4">
        <label
          htmlFor="edit-alasan"
          className="text-sm font-semibold text-daun-tua"
        >
          Alasan perubahan <span className="text-destructive">*</span>
        </label>
        <p className="text-xs text-tinta/75">
          Jelaskan bagian apa yang diperbaiki agar admin mudah meninjau (10–300
          karakter, tanpa tautan).
        </p>
        <textarea
          id="edit-alasan"
          rows={2}
          value={alasan}
          onChange={(e) => setAlasan(e.target.value)}
          placeholder="Mis. Memperbaiki takaran garam dan menambahkan langkah menumis bumbu."
          maxLength={BATAS.ALASAN_MAKS}
          disabled={status === 'mengirim'}
          aria-invalid={Boolean(galat.alasan)}
          aria-describedby={galat.alasan ? 'galat-edit-alasan' : undefined}
          className={KELAS_TEXTAREA}
        />
        {galat.alasan && (
          <p id="galat-edit-alasan" className="text-xs text-destructive">
            {galat.alasan}
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="edit-nama"
            className="text-sm font-semibold text-daun-tua"
          >
            Nama kontributor / pengaju{' '}
            <span className="text-destructive">*</span>
          </label>
          <Input
            id="edit-nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            maxLength={BATAS.NAMA_MAKS}
            disabled={status === 'mengirim'}
            aria-invalid={Boolean(galat.nama)}
            aria-describedby={galat.nama ? 'galat-edit-nama' : undefined}
            className="h-11 rounded-xl bg-kertas"
          />
          {galat.nama && (
            <p id="galat-edit-nama" className="text-xs text-destructive">
              {galat.nama}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="edit-asal"
            className="text-sm font-semibold text-daun-tua"
          >
            Asal daerah <span className="text-destructive">*</span>
          </label>
          <Input
            id="edit-asal"
            value={asal}
            onChange={(e) => setAsal(e.target.value)}
            maxLength={BATAS.ASAL_MAKS}
            disabled={status === 'mengirim'}
            aria-invalid={Boolean(galat.asal)}
            aria-describedby={galat.asal ? 'galat-edit-asal' : undefined}
            className="h-11 rounded-xl bg-kertas"
          />
          {galat.asal && (
            <p id="galat-edit-asal" className="text-xs text-destructive">
              {galat.asal}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="edit-judul"
            className="text-sm font-semibold text-daun-tua"
          >
            Judul resep <span className="text-destructive">*</span>
          </label>
          <Input
            id="edit-judul"
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            maxLength={BATAS.JUDUL_MAKS}
            disabled={status === 'mengirim'}
            aria-invalid={Boolean(galat.judul)}
            aria-describedby={galat.judul ? 'galat-edit-judul' : undefined}
            className="h-11 rounded-xl bg-kertas"
          />
          {galat.judul && (
            <p id="galat-edit-judul" className="text-xs text-destructive">
              {galat.judul}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="edit-kategori"
            className="text-sm font-semibold text-daun-tua"
          >
            Kategori <span className="text-destructive">*</span>
          </label>
          <select
            id="edit-kategori"
            value={kategori}
            onChange={(e) => setKategori(e.target.value as KategoriResep)}
            disabled={status === 'mengirim'}
            aria-invalid={Boolean(galat.kategori)}
            aria-describedby={
              galat.kategori ? 'galat-edit-kategori' : undefined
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
            <p id="galat-edit-kategori" className="text-xs text-destructive">
              {galat.kategori}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="edit-deskripsi"
          className="text-sm font-semibold text-daun-tua"
        >
          Deskripsi singkat <span className="text-destructive">*</span>
        </label>
        <textarea
          id="edit-deskripsi"
          rows={3}
          value={deskripsi}
          onChange={(e) => setDeskripsi(e.target.value)}
          maxLength={BATAS.DESKRIPSI_MAKS}
          disabled={status === 'mengirim'}
          aria-invalid={Boolean(galat.deskripsi)}
          aria-describedby={
            galat.deskripsi ? 'galat-edit-deskripsi' : undefined
          }
          className={KELAS_TEXTAREA}
        />
        {galat.deskripsi && (
          <p id="galat-edit-deskripsi" className="text-xs text-destructive">
            {galat.deskripsi}
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="edit-waktu"
            className="text-sm font-semibold text-daun-tua"
          >
            Perkiraan waktu (menit){' '}
            <span className="font-normal text-muted-foreground">(opsional)</span>
          </label>
          <Input
            id="edit-waktu"
            type="number"
            inputMode="numeric"
            min={BATAS.WAKTU_MIN}
            max={BATAS.WAKTU_MAKS}
            value={waktuMenit}
            onChange={(e) => setWaktuMenit(e.target.value)}
            disabled={status === 'mengirim'}
            aria-invalid={Boolean(galat.waktuMenit)}
            aria-describedby={galat.waktuMenit ? 'galat-edit-waktu' : undefined}
            className="h-11 rounded-xl bg-kertas"
          />
          {galat.waktuMenit && (
            <p id="galat-edit-waktu" className="text-xs text-destructive">
              {galat.waktuMenit}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="edit-porsi"
            className="text-sm font-semibold text-daun-tua"
          >
            Porsi{' '}
            <span className="font-normal text-muted-foreground">(opsional)</span>
          </label>
          <Input
            id="edit-porsi"
            value={porsi}
            onChange={(e) => setPorsi(e.target.value)}
            maxLength={BATAS.PORSI_MAKS}
            disabled={status === 'mengirim'}
            aria-invalid={Boolean(galat.porsi)}
            aria-describedby={galat.porsi ? 'galat-edit-porsi' : undefined}
            className="h-11 rounded-xl bg-kertas"
          />
          {galat.porsi && (
            <p id="galat-edit-porsi" className="text-xs text-destructive">
              {galat.porsi}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="edit-bahan"
          className="text-sm font-semibold text-daun-tua"
        >
          Bahan-bahan <span className="text-destructive">*</span>
        </label>
        <p className="text-xs text-muted-foreground">
          Tulis satu bahan per baris (tanpa tautan).
        </p>
        <textarea
          id="edit-bahan"
          rows={5}
          value={bahanTeks}
          onChange={(e) => setBahanTeks(e.target.value)}
          disabled={status === 'mengirim'}
          aria-invalid={Boolean(galat.bahan)}
          aria-describedby={galat.bahan ? 'galat-edit-bahan' : undefined}
          className={KELAS_TEXTAREA}
        />
        {galat.bahan && (
          <p id="galat-edit-bahan" className="text-xs text-destructive">
            {galat.bahan}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="edit-langkah"
          className="text-sm font-semibold text-daun-tua"
        >
          Langkah pembuatan <span className="text-destructive">*</span>
        </label>
        <p className="text-xs text-muted-foreground">
          Tulis satu langkah per baris secara berurutan.
        </p>
        <textarea
          id="edit-langkah"
          rows={6}
          value={langkahTeks}
          onChange={(e) => setLangkahTeks(e.target.value)}
          disabled={status === 'mengirim'}
          aria-invalid={Boolean(galat.langkah)}
          aria-describedby={galat.langkah ? 'galat-edit-langkah' : undefined}
          className={KELAS_TEXTAREA}
        />
        {galat.langkah && (
          <p id="galat-edit-langkah" className="text-xs text-destructive">
            {galat.langkah}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="edit-tips"
          className="text-sm font-semibold text-daun-tua"
        >
          Tips memasak{' '}
          <span className="font-normal text-muted-foreground">(opsional)</span>
        </label>
        <textarea
          id="edit-tips"
          rows={3}
          value={tipsTeks}
          onChange={(e) => setTipsTeks(e.target.value)}
          disabled={status === 'mengirim'}
          aria-invalid={Boolean(galat.tips)}
          aria-describedby={galat.tips ? 'galat-edit-tips' : undefined}
          className={KELAS_TEXTAREA}
        />
        {galat.tips && (
          <p id="galat-edit-tips" className="text-xs text-destructive">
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
              disabled={status === 'mengirim'}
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
              disabled={status === 'mengirim'}
              className="h-11 rounded-xl bg-kertas"
            />
            <Input
              aria-label={`URL sumber ${idx + 1}`}
              type="url"
              value={item.url}
              onChange={(e) => ubahSumber(idx, 'url', e.target.value)}
              placeholder="https://... (opsional)"
              maxLength={BATAS.SUMBER_URL_MAKS}
              disabled={status === 'mengirim'}
              className="h-11 rounded-xl bg-kertas"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => hapusSumber(idx)}
              disabled={status === 'mengirim'}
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

      <div className="space-y-3">
        <label
          htmlFor="edit-foto"
          className="text-sm font-semibold text-daun-tua"
        >
          Foto hidangan{' '}
          <span className="font-normal text-muted-foreground">(opsional)</span>
        </label>
        <p className="text-xs text-muted-foreground">
          Biarkan bila tidak ingin mengganti foto. Pilih berkas JPG, PNG, atau
          WebP untuk mengganti (otomatis dikompresi ke WebP).
        </p>

        {modeFoto === 'tetap' && resep.gambar && (
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-krim/50 p-3">
            <img
              src={resep.gambar}
              alt={`Foto saat ini untuk ${resep.judul}`}
              className="h-24 w-36 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1 text-xs text-muted-foreground">
              <p className="font-semibold text-daun-tua">Foto saat ini</p>
              <p>Akan tetap digunakan bila tidak diganti atau dihapus.</p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={tandaiHapusFoto}
              disabled={status === 'mengirim'}
              className="min-h-11 gap-1.5 rounded-xl text-destructive hover:text-destructive"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Hapus foto
            </Button>
          </div>
        )}

        {modeFoto === 'hapus' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 p-3.5 text-xs text-tinta">
            <span>Foto resep akan dihapus setelah disetujui admin.</span>
            <Button
              type="button"
              variant="outline"
              onClick={kembalikanFotoSemula}
              disabled={status === 'mengirim'}
              className="min-h-10 gap-1.5 rounded-xl"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Batalkan hapus foto
            </Button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={inputFotoRef}
            id="edit-foto"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={tanganiPilihFoto}
            disabled={status === 'mengirim' || sedangKompres}
            aria-describedby={galat.foto ? 'galat-edit-foto' : undefined}
            className="block w-full max-w-sm text-sm text-tinta file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-xl file:border file:border-border file:bg-daun-muda/70 file:px-4 file:text-sm file:font-semibold file:text-daun-tua hover:file:bg-daun-muda"
          />
          {sedangKompres && (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Mengompresi foto...
            </span>
          )}
        </div>

        {modeFoto === 'ganti' && fotoBaru && (
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-krim/50 p-3">
            <img
              src={fotoBaru.urlPratinjau}
              alt="Pratinjau foto baru"
              className="h-24 w-36 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1 space-y-1 text-xs text-muted-foreground">
              <p className="inline-flex items-center gap-1.5 font-semibold text-daun-tua">
                <ImagePlus className="size-4 text-daun" aria-hidden="true" />
                Foto baru siap dikirim
              </p>
              <p>
                Hasil kompresi: {formatUkuranKb(fotoBaru.ukuran)} (
                {fotoBaru.tipe === 'image/webp'
                  ? 'WebP'
                  : 'JPEG → dikonversi WebP di server'}
                )
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={kembalikanFotoSemula}
              disabled={status === 'mengirim'}
              className="min-h-11 gap-1.5 rounded-xl"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Batal ganti
            </Button>
          </div>
        )}

        {galat.foto && (
          <p id="galat-edit-foto" className="text-xs text-destructive">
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
            disabled={status === 'mengirim'}
            aria-invalid={Boolean(galat.persetujuan)}
            aria-describedby={
              galat.persetujuan ? 'galat-edit-persetujuan' : undefined
            }
            className="mt-1 size-5 shrink-0 accent-daun"
          />
          <span>
            Saya menyetujui perubahan resep ini untuk ditinjau dan diterbitkan
            oleh admin, serta berhak membagikan teks maupun foto yang dikirim.
          </span>
        </label>
        {galat.persetujuan && (
          <p id="galat-edit-persetujuan" className="text-xs text-destructive">
            {galat.persetujuan}
          </p>
        )}
      </div>

      {pakaiTurnstile && (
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
        <Link
          to={`/resep/${resep.id}`}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-daun underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Batal &amp; kembali
        </Link>
        <Button
          type="submit"
          disabled={status === 'mengirim' || sedangKompres}
          className="min-h-11 gap-2 px-6 font-semibold"
        >
          {status === 'mengirim' ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Mengirim...
            </>
          ) : (
            <>
              <Send className="size-4" aria-hidden="true" />
              Kirim Usulan Edit
            </>
          )}
        </Button>
      </div>
    </form>
  )
}

export function EditResep() {
  const { id } = useParams<{ id: string }>()
  const { daftarResep, site } = useDataEbook()

  const resep = daftarResep.find((item) => item.id === id) ?? null
  const bolehEdit = resep ? bolehDimodifikasiPengunjung(resep) : false

  useMetaHalaman(
    resep ? `Edit ${resep.judul} — ${site.judul}` : `Resep tidak ditemukan — ${site.judul}`,
    resep
      ? `Usulkan pembaruan untuk resep kontribusi ${resep.judul}.`
      : site.deskripsiSitus
  )

  if (!resep) {
    return <TidakDitemukan />
  }

  return (
    <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
      <div className="mx-auto max-w-3xl py-10 sm:py-14 lg:py-16">
        <Link
          to={`/resep/${resep.id}`}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-daun underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kembali ke {resep.judul}
        </Link>

        <header className="mt-4 space-y-3">
          <p className="eyebrow">Usulan Perubahan</p>
          <h1 className="font-display text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-daun-tua sm:text-5xl">
            Edit Resep
          </h1>
          <p className="max-w-2xl text-base leading-7 text-tinta/75">
            Ubah rincian resep <strong>{resep.judul}</strong>. Perubahan tidak
            langsung tayang — admin akan meninjau terlebih dahulu sebelum
            diterbitkan.
          </p>
        </header>

        {!bolehEdit ? (
          <section className="mt-8 space-y-5 rounded-[2rem] border border-border bg-kertas p-8 text-center shadow-[0_24px_60px_-40px_rgba(39,59,46,0.45)]">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-daun-muda text-daun">
              <Lock className="size-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-semibold text-daun-tua">
                Resep Bawaan Dikunci
              </h2>
              <p className="mx-auto max-w-md text-sm leading-6 text-tinta/75">
                Resep asli bawaan ebook hampers tidak dapat diubah lewat formulir
                publik demi menjaga keutuhan tautan dan QR cetak.
              </p>
            </div>
            <Link
              to={`/resep/${resep.id}`}
              className="inline-flex min-h-11 items-center rounded-xl bg-daun px-5 text-sm font-semibold text-krim transition-colors hover:bg-daun-tua"
            >
              Kembali ke Resep
            </Link>
          </section>
        ) : (
          <FormulirEditResep key={resep.id} resep={resep} />
        )}
      </div>
    </div>
  )
}
