import { useEffect } from 'react'
import { motion } from 'motion/react'
import { X } from 'lucide-react'
import { FALLBACK_PHOTO_URL } from '../lib/supabase'
import { EDITORIAL_EASE } from '../utils/motion'

export default function LightboxModal({ photoUrl, nama, instansi, onClose }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown, true)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [onClose])

  const resolvedUrl = photoUrl || FALLBACK_PHOTO_URL

  const handleImageError = (event) => {
    if (event.currentTarget.src !== FALLBACK_PHOTO_URL) {
      event.currentTarget.src = FALLBACK_PHOTO_URL
    }
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau foto layar penuh ${nama}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
      onClick={onClose}
      className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/90 p-4 sm:p-6"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup tampilan layar penuh"
        className="fixed top-4 right-4 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-white/15 text-white transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      <motion.figure
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 6 }}
        transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[90vh] max-w-5xl flex-col items-center"
      >
        <img
          src={resolvedUrl}
          alt={`Foto bersama penarikan PKL ${nama} dari ${instansi}`}
          onError={handleImageError}
          className="max-h-[80vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
        />
        <figcaption className="mt-3 text-center text-sm text-white/90">
          <span className="font-semibold">{nama}</span>
          {instansi ? <span className="text-white/75"> ({instansi})</span> : null}
        </figcaption>
      </motion.figure>
    </motion.div>
  )
}
