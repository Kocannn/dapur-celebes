import { useEffect, useRef } from 'react'

interface TurnstileRenderOptions {
  sitekey: string
  action?: string
  theme?: 'light' | 'dark' | 'auto'
  callback?: (token: string) => void
  'expired-callback'?: () => void
  'error-callback'?: () => void
}

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: TurnstileRenderOptions
  ) => string
  reset: (widgetId?: string) => void
  remove: (widgetId?: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const TURNSTILE_SCRIPT_URL =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let janjiSkrip: Promise<void> | null = null

function muatSkripTurnstile(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.turnstile) return Promise.resolve()
  if (janjiSkrip) return janjiSkrip

  janjiSkrip = new Promise<void>((resolve, reject) => {
    const sudahAda = document.querySelector<HTMLScriptElement>(
      `script[src="${TURNSTILE_SCRIPT_URL}"]`
    )
    if (sudahAda) {
      if (window.turnstile) {
        resolve()
        return
      }
      sudahAda.addEventListener('load', () => resolve(), { once: true })
      sudahAda.addEventListener(
        'error',
        () => {
          janjiSkrip = null
          reject(new Error('Gagal memuat skrip keamanan Turnstile.'))
        },
        { once: true }
      )
      return
    }

    const script = document.createElement('script')
    script.src = TURNSTILE_SCRIPT_URL
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => {
      janjiSkrip = null
      reject(new Error('Gagal memuat skrip keamanan Turnstile.'))
    }
    document.head.appendChild(script)
  })

  return janjiSkrip
}

interface WidgetTurnstileProps {
  siteKey: string
  resetKey: number
  onToken: (token: string) => void
  onKedaluwarsa: () => void
  onGalat: () => void
}

export function WidgetTurnstile({
  siteKey,
  resetKey,
  onToken,
  onKedaluwarsa,
  onGalat,
}: WidgetTurnstileProps) {
  const wadahRef = useRef<HTMLDivElement>(null)
  const widgetIdRef = useRef<string | null>(null)
  const cbRef = useRef({ onToken, onKedaluwarsa, onGalat })

  useEffect(() => {
    cbRef.current = { onToken, onKedaluwarsa, onGalat }
  }, [onToken, onKedaluwarsa, onGalat])

  useEffect(() => {
    if (!siteKey) return
    let dibatalkan = false

    muatSkripTurnstile()
      .then(() => {
        if (dibatalkan || !wadahRef.current || !window.turnstile) return
        widgetIdRef.current = window.turnstile.render(wadahRef.current, {
          sitekey: siteKey,
          action: 'kirim-resep',
          theme: 'light',
          callback: (token) => cbRef.current.onToken(token),
          'expired-callback': () => cbRef.current.onKedaluwarsa(),
          'error-callback': () => cbRef.current.onGalat(),
        })
      })
      .catch(() => {
        if (!dibatalkan) {
          cbRef.current.onGalat()
        }
      })

    return () => {
      dibatalkan = true
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current)
        } catch {
          // Abaikan bila elemen sudah dilepas
        }
        widgetIdRef.current = null
      }
    }
  }, [siteKey])

  useEffect(() => {
    if (resetKey === 0) return
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current)
      } catch {
        // Abaikan
      }
    }
  }, [resetKey])

  return <div ref={wadahRef} className="min-h-[65px]" />
}
