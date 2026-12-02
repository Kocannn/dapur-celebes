import { useState } from 'react'
import { Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface TombolBagikanProps {
  judul: string
  teks?: string
  url?: string
  label?: string
  variant?: 'default' | 'outline' | 'secondary' | 'ghost'
}

export function TombolBagikan({
  judul,
  teks,
  url,
  label = 'Bagikan',
  variant = 'outline',
}: TombolBagikanProps) {
  const [status, setStatus] = useState('')

  async function bagikan() {
    const tujuan = url ?? window.location.href

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: judul,
          text: teks ?? judul,
          url: tujuan,
        })
        return
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
      }
    }

    try {
      await navigator.clipboard.writeText(tujuan)
      setStatus('Tautan tersalin')
      window.setTimeout(() => setStatus(''), 2500)
    } catch {
      setStatus('Gagal menyalin tautan')
      window.setTimeout(() => setStatus(''), 2500)
    }
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant={variant}
        onClick={bagikan}
        className={cn(
          'min-h-11 gap-2 px-4 font-semibold',
          (variant === 'outline' || variant === 'ghost') && 'text-daun-tua'
        )}
      >
        <Share2 className="size-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </Button>
      {status && (
        <span
          role="status"
          aria-live="polite"
          className="text-xs font-semibold text-daun"
        >
          {status}
        </span>
      )}
    </div>
  )
}
