import { Link } from 'react-router-dom'
import { List, UtensilsCrossed } from 'lucide-react'
import { PemisahOrnamen } from '@/components/PemisahOrnamen'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { buttonVariants } from '@/components/ui/button'
import { useDataEbook } from '@/lib/data-context'
import { useMetaHalaman } from '@/lib/useMetaHalaman'
import { cn } from '@/lib/utils'

export function Tentang() {
  const { site } = useDataEbook()
  useMetaHalaman(`Tentang — ${site.judul}`, site.tentang.alasanEbook)
  const gambarHampers = site.gambarSampul ?? '/ilustrasi/sampul.svg'
  const adaWhatsapp = site.kontak.whatsapp.trim() !== ''
  const adaInstagram = site.kontak.instagram.trim() !== ''

  return (
    <div className="mx-auto max-w-[680px] space-y-8 px-4 py-6 sm:py-8">
      <section aria-labelledby="judul-tentang" className="space-y-4">
        <div className="flex items-center gap-2 text-aren">
          <UtensilsCrossed className="size-5 shrink-0" aria-hidden="true" />
          <p className="text-xs font-semibold tracking-[0.16em] uppercase">
            Tentang Hampers Ini
          </p>
        </div>

        <h1
          id="judul-tentang"
          className="font-display text-2xl font-semibold leading-tight text-aren sm:text-3xl"
        >
          {site.namaProyek}
        </h1>

        <div className="overflow-hidden rounded-2xl border border-emas/40 bg-aren">
          <img
            src={gambarHampers}
            alt={`Ilustrasi ${site.namaProyek}`}
            width={800}
            height={450}
            className="aspect-[16/9] w-full object-cover"
          />
        </div>

        <div className="space-y-3 text-base leading-[1.65] text-tinta">
          {site.tentang.cerita.map((paragraf, idx) => (
            <p key={idx}>{paragraf}</p>
          ))}
        </div>
      </section>

      <PemisahOrnamen />

      <section aria-labelledby="judul-isi-hampers" className="space-y-3">
        <h2
          id="judul-isi-hampers"
          className="font-display text-xl font-semibold text-aren"
        >
          Mengenal Isi Hampers &amp; Ebook
        </h2>

        <Accordion
          defaultValue={['bagea', 'gula-semut']}
          multiple
          className="rounded-xl border border-border bg-card px-4"
        >
          <AccordionItem value="bagea">
            <AccordionTrigger className="min-h-12 items-center py-3 font-display text-base font-semibold text-aren">
              Mengenal Kue Bagea
            </AccordionTrigger>
            <AccordionContent className="text-base leading-[1.6] text-tinta/90">
              <p>{site.tentang.bagea}</p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="gula-semut">
            <AccordionTrigger className="min-h-12 items-center py-3 font-display text-base font-semibold text-aren">
              Mengenal Gula Semut
            </AccordionTrigger>
            <AccordionContent className="text-base leading-[1.6] text-tinta/90">
              <p>{site.tentang.gulaSemut}</p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="alasan">
            <AccordionTrigger className="min-h-12 items-center py-3 font-display text-base font-semibold text-aren">
              Mengapa Ebook Ini Dibuat
            </AccordionTrigger>
            <AccordionContent className="text-base leading-[1.6] text-tinta/90">
              <p>{site.tentang.alasanEbook}</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      <PemisahOrnamen />

      <section
        aria-labelledby="judul-pesan"
        className="space-y-4 rounded-xl border border-emas/50 bg-secondary/55 p-5"
      >
        <h2
          id="judul-pesan"
          className="font-display text-xl font-semibold text-aren"
        >
          Pemesanan Kembali &amp; Kontak
        </h2>
        <p className="text-base leading-[1.6] text-tinta">
          {site.tentang.caraPesan}
        </p>

        {(adaWhatsapp || adaInstagram) && (
          <div className="flex flex-wrap gap-3 pt-1">
            {adaWhatsapp && (
              <a
                href={`https://wa.me/${site.kontak.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: 'default' }),
                  'min-h-11 px-5 font-semibold'
                )}
              >
                Hubungi via WhatsApp
              </a>
            )}
            {adaInstagram && (
              <a
                href={
                  site.kontak.instagram.startsWith('http')
                    ? site.kontak.instagram
                    : `https://instagram.com/${site.kontak.instagram.replace(/^@/, '')}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: 'outline' }),
                  'min-h-11 px-5 font-semibold text-aren'
                )}
              >
                Instagram {site.kontak.instagram}
              </a>
            )}
          </div>
        )}
      </section>

      <section
        aria-label="Penutup"
        className="space-y-4 rounded-xl border border-border bg-card p-6 text-center"
      >
        <p className="font-display text-lg font-semibold text-aren">
          {site.tentang.terimaKasih}
        </p>
        <div>
          <Link
            to="/daftar-isi"
            className={cn(
              buttonVariants({ variant: 'default' }),
              'min-h-11 gap-2 px-5 font-semibold'
            )}
          >
            <List className="size-4" aria-hidden="true" />
            Kembali ke Daftar Isi
          </Link>
        </div>
      </section>
    </div>
  )
}
