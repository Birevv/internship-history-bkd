import { useRef } from 'react'
import { motion } from 'motion/react'
import { Search, X } from 'lucide-react'
import {
  EDITORIAL_EASE,
  heroContainerVariants,
  heroItemVariants,
} from '../utils/motion'
import YogyaBackgroundAccent from './YogyaBackgroundAccent'

export default function HeroSection({ searchQuery, onSearchChange }) {
  const heroRef = useRef(null)

  return (
    <section
      ref={heroRef}
      id="beranda"
      className="relative scroll-mt-24 overflow-hidden bg-surface"
    >
      <YogyaBackgroundAccent containerRef={heroRef} />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:px-8 lg:pt-20 lg:pb-24">
        <motion.div
          variants={heroContainerVariants}
          initial="hidden"
          animate="visible"
          className="mx-auto max-w-3xl text-center"
        >
          <motion.h1
            variants={heroItemVariants}
            className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
          >
            Jejak &amp; Riwayat PKL/Magang{' '}
            <span className="relative inline-block text-mint-deep">
              <span className="relative z-10">BKD DIY</span>
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.45, delay: 0.25, ease: EDITORIAL_EASE }}
                style={{ originX: 0 }}
                className="absolute inset-x-0 bottom-1 z-0 h-3 rounded-sm bg-sun/85"
              />
            </span>
          </motion.h1>

          <motion.p
            variants={heroItemVariants}
            className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg"
          >
            Arsip dokumentasi, periode penempatan, serta kesan dan pesan peserta
            Praktik Kerja Lapangan dan Magang di lingkungan Badan Kepegawaian
            Daerah Daerah Istimewa Yogyakarta.
          </motion.p>

          <motion.div variants={heroItemVariants} className="mx-auto mt-8 max-w-xl">
            <label htmlFor="search-alumni" className="sr-only">
              Cari nama peserta, sekolah atau kampus, divisi, atau kesan PKL
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-4 h-5 w-5 text-mint-dark"
                aria-hidden="true"
              />
              <input
                id="search-alumni"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari nama peserta, sekolah/kampus, divisi, atau kesan..."
                className="min-h-12 w-full rounded-2xl border border-mint-light bg-white py-3 pr-12 pl-12 text-sm text-slate-800 shadow-xs placeholder:text-slate-400 transition-all duration-200 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none sm:text-base"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-2 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-mint-soft hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
