import { UtensilsCrossed } from 'lucide-react'
import { KartuResep } from '@/components/KartuResep'
import { useDataEbook } from '@/lib/data-context'

export function DaftarIsi() {
  const { daftarResep } = useDataEbook()

  return (
    <div className="mx-auto max-w-[680px] space-y-6 px-4 py-6 sm:py-8">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-aren">
          <UtensilsCrossed className="size-5 shrink-0" aria-hidden="true" />
          <h1 className="font-display text-2xl font-semibold sm:text-3xl">
            Daftar Isi
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          {daftarResep.length} resep kuliner Sulawesi siap dibaca.
        </p>
      </div>

      <div className="space-y-3">
        {daftarResep.map((resep, idx) => (
          <KartuResep key={resep.id} resep={resep} nomor={idx + 1} />
        ))}
      </div>
    </div>
  )
}
