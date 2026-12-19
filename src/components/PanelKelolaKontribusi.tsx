import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Loader2,
  Pencil,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import { WidgetTurnstile } from '@/components/WidgetTurnstile'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { BATAS, validasiHapusKontribusi } from '@/lib/aturan-kontribusi'
import { cn } from '@/lib/utils'
import type { Resep } from '@/types/resep'

interface PanelKelolaKontribusiProps {
  resep: Resep
}

const KELAS_TEXTAREA =
  'w-full rounded-xl border border-input bg-kertas px-3.5 py-2.5 text-sm leading-6 text-tinta placeholder:text-muted-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50'

export function PanelKelolaKontribusi({ resep }: PanelKelolaKontribusiProps) {
  const siteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '').trim()
  const pakaiTurnstile = siteKey.length > 0

  const waktuMulaiRef = useRef<number>(0)

  const [formHapusTerbuka, setFormHapusTerbuka] = useState(false)
  const [nama, setNama] = useState('')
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

  function tutupFormHapus() {
    setFormHapusTerbuka(false)
    setPesanUmum('')
    setGalat({})
    setGalatTurnstile('')
  }

  async function tanganiKirimHapus(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'mengirim') return

    setPesanUmum('')
    setGalat({})

    const payloadValidasi = {
      id: resep.id,
      nama,
      alasan,
      persetujuan,
    }

    const hasilCek = validasiHapusKontribusi(payloadValidasi)
    if (!hasilCek.ok) {
      setGalat(hasilCek.galat)
      setPesanUmum(
        hasilCek.galat.umum ||
          'Mohon periksa kembali kolom pengajuan penghapusan.'
      )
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
          aksi: 'hapus',
          ...payloadValidasi,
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
            'Permintaan penghapusan resep telah dikirim dan menunggu persetujuan admin.'
        )
        return
      }

      if (res.status === 422 && data?.galat) {
        setGalat(data.galat)
      }
      setPesanUmum(
        data?.pesan ||
          'Permintaan penghapusan belum berhasil dikirim. Silakan coba lagi.'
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
    <section
      aria-label="Kelola resep kontribusi"
      className="space-y-4 rounded-[1.75rem] border border-border bg-kertas p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="eyebrow">Resep Kontribusi</p>
          <p className="text-sm leading-6 text-tinta/75">
            Ada kekeliruan atau perlu pembaruan? Setiap usulan edit maupun
            penghapusan akan ditinjau admin terlebih dahulu.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={`/resep/${resep.id}/edit`}
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'min-h-11 gap-2 rounded-xl px-4 text-sm font-semibold text-daun-tua'
            )}
          >
            <Pencil className="size-4" aria-hidden="true" />
            Edit Resep
          </Link>
          {status !== 'sukses' && (
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                formHapusTerbuka
                  ? tutupFormHapus()
                  : setFormHapusTerbuka(true)
              }
              aria-expanded={formHapusTerbuka}
              className="min-h-11 gap-2 rounded-xl px-4 text-sm font-semibold text-destructive hover:text-destructive"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              {formHapusTerbuka ? 'Tutup Form Hapus' : 'Ajukan Hapus'}
            </Button>
          )}
        </div>
      </div>

      {status === 'sukses' && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-daun/25 bg-daun-muda/40 p-4 text-sm leading-6 text-daun-tua"
        >
          <CheckCircle2
            className="mt-0.5 size-5 shrink-0 text-daun"
            aria-hidden="true"
          />
          <p>{pesanSukses}</p>
        </div>
      )}

      {formHapusTerbuka && status !== 'sukses' && (
        <form
          onSubmit={tanganiKirimHapus}
          noValidate
          className="space-y-4 border-t border-border pt-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none fixed -left-[9999px] top-auto h-px w-px overflow-hidden opacity-0"
          >
            <label htmlFor="hapus-situs-web">Situs web</label>
            <input
              id="hapus-situs-web"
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
              className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive"
            >
              <TriangleAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{pesanUmum}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="hapus-nama"
              className="text-sm font-semibold text-daun-tua"
            >
              Nama pengaju <span className="text-destructive">*</span>
            </label>
            <Input
              id="hapus-nama"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Nama Anda (mis. kontributor asli)"
              maxLength={BATAS.NAMA_MAKS}
              disabled={status === 'mengirim'}
              aria-invalid={Boolean(galat.nama)}
              aria-describedby={galat.nama ? 'galat-hapus-nama' : undefined}
              className="h-11 rounded-xl bg-kertas"
            />
            {galat.nama && (
              <p id="galat-hapus-nama" className="text-xs text-destructive">
                {galat.nama}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="hapus-alasan"
              className="text-sm font-semibold text-daun-tua"
            >
              Alasan penghapusan <span className="text-destructive">*</span>
            </label>
            <textarea
              id="hapus-alasan"
              rows={3}
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              placeholder="Jelaskan alasan resep ini perlu dihapus (minimal 10 karakter, tanpa tautan)."
              maxLength={BATAS.ALASAN_MAKS}
              disabled={status === 'mengirim'}
              aria-invalid={Boolean(galat.alasan)}
              aria-describedby={galat.alasan ? 'galat-hapus-alasan' : undefined}
              className={KELAS_TEXTAREA}
            />
            {galat.alasan && (
              <p id="galat-hapus-alasan" className="text-xs text-destructive">
                {galat.alasan}
              </p>
            )}
          </div>

          <div className="space-y-1.5 rounded-2xl border border-border bg-krim/50 p-3.5">
            <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-tinta">
              <input
                type="checkbox"
                checked={persetujuan}
                onChange={(e) => setPersetujuan(e.target.checked)}
                disabled={status === 'mengirim'}
                aria-invalid={Boolean(galat.persetujuan)}
                aria-describedby={
                  galat.persetujuan ? 'galat-hapus-persetujuan' : undefined
                }
                className="mt-1 size-5 shrink-0 accent-daun"
              />
              <span>
                Saya yakin mengajukan penghapusan resep{' '}
                <strong>{resep.judul}</strong> untuk ditinjau admin.
              </span>
            </label>
            {galat.persetujuan && (
              <p
                id="galat-hapus-persetujuan"
                className="text-xs text-destructive"
              >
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

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={tutupFormHapus}
              disabled={status === 'mengirim'}
              className="min-h-11 rounded-xl px-4"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={status === 'mengirim'}
              className="min-h-11 gap-2 rounded-xl bg-destructive px-5 font-semibold text-white hover:bg-destructive/90"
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
                  <Trash2 className="size-4" aria-hidden="true" />
                  Kirim Pengajuan Hapus
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
