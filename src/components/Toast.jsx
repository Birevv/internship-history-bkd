import { useEffect } from 'react'
import { CheckCircle2, X } from 'lucide-react'

export default function Toast({ message, onClose, duration = 3500 }) {
  useEffect(() => {
    if (!message) return undefined
    const timer = window.setTimeout(() => {
      onClose()
    }, duration)
    return () => window.clearTimeout(timer)
  }, [message, duration, onClose])

  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 left-4 z-50 flex max-w-sm items-center gap-3 rounded-2xl bg-mint-deep px-4 py-3.5 text-sm font-medium text-white shadow-lg animate-slide-up sm:right-6 sm:bottom-6 sm:left-auto"
    >
      <CheckCircle2 className="h-5 w-5 shrink-0 text-sun" aria-hidden="true" />
      <span className="leading-snug">{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="ml-auto inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sun"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}
