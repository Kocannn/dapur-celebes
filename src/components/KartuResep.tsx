import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { WARNA_KATEGORI } from '@/lib/kategori'
import type { Resep } from '@/types/resep'

interface KartuResepProps {
  resep: Resep
  nomor: number
}

export function KartuResep({ resep, nomor }: KartuResepProps) {
  const nomorTeks = String(nomor).padStart(2, '0')
  const sumberGambar = resep.gambar ?? '/ilustrasi/pola.svg'
  const teksAlt = resep.gambar
    ? `Foto hidangan ${resep.judul}`
    : `Ilustrasi pengganti untuk resep ${resep.judul}`

  return (
    <Link
      to={`/resep/${resep.id}`}
      className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
    >
      <Card className="overflow-hidden border-border bg-card py-0 transition-shadow group-hover:shadow-md">
        <div className="flex flex-col sm:flex-row">
          <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-secondary sm:aspect-auto sm:w-40">
            <img
              src={sumberGambar}
              alt={teksAlt}
              width={640}
              height={360}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <span className="absolute top-2 left-2 rounded-md bg-aren/90 px-2 py-0.5 font-display text-xs font-semibold text-krim">
              {nomorTeks}
            </span>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-2.5 p-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className={WARNA_KATEGORI[resep.kategori]}
                >
                  {resep.kategori}
                </Badge>
                <span className="text-xs font-semibold text-muted-foreground">
                  {resep.asal}
                </span>
              </div>

              <h3 className="line-clamp-2 font-display text-lg font-semibold leading-snug text-tinta group-hover:text-aren">
                {resep.judul}
              </h3>
            </div>

            <p className="text-xs text-muted-foreground">
              {resep.bahan.length} bahan &middot; {resep.langkah.length} langkah
            </p>
          </div>
        </div>
      </Card>
    </Link>
  )
}
