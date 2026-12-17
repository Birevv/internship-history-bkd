import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  AlertCircle,
  FolderSearch,
  LogIn,
  Plus,
  RefreshCw,
  RotateCcw,
} from 'lucide-react'
import {
  fadeUpItemVariants,
  staggerGridVariants,
  VIEWPORT_ONCE,
} from '../utils/motion'
import AlumniCard from './AlumniCard'

function SkeletonCard() {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-2xl border border-mint-light/70 bg-white"
      aria-hidden="true"
    >
      <div className="aspect-video w-full animate-pulse bg-mint-soft" />
      <div className="flex flex-1 flex-col p-5">
        <div className="h-5 w-2/3 animate-pulse rounded bg-mint-soft" />
        <div className="mt-2 h-4 w-1/2 animate-pulse rounded bg-surface" />
        <div className="mt-4 flex gap-3">
          <div className="h-3.5 w-24 animate-pulse rounded bg-surface" />
          <div className="h-3.5 w-20 animate-pulse rounded bg-surface" />
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-3.5 w-full animate-pulse rounded bg-surface" />
          <div className="h-3.5 w-5/6 animate-pulse rounded bg-surface" />
        </div>
        <div className="mt-6 flex items-center justify-between border-t border-mint-light/40 pt-4">
          <div className="h-6 w-20 animate-pulse rounded-lg bg-mint-soft" />
          <div className="h-6 w-24 animate-pulse rounded-lg bg-mint-soft" />
        </div>
      </div>
    </div>
  )
}

export default function GalleryGrid({
  items,
  loading,
  error,
  hasActiveFilters,
  isAuthenticated = false,
  onResetFilters,
  onRetry,
}) {
  if (loading) {
    return (
      <div aria-busy="true" aria-live="polite">
        <p className="sr-only">Memuat galeri riwayat PKL dari database...</p>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
          Gagal Memuat Galeri Riwayat
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-mint-dark px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-mint-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Coba Muat Ulang</span>
        </button>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-mint-light/70 bg-white p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mint-soft text-mint-dark">
          <FolderSearch className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
          {hasActiveFilters
            ? 'Tidak Ada Riwayat yang Cocok'
            : 'Belum Ada Riwayat PKL Tercatat'}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {hasActiveFilters
            ? 'Coba ubah kata kunci pencarian atau atur ulang filter divisi, jenjang, dan tahun.'
            : 'Jadilah alumni pertama yang mendokumentasikan pengalaman PKL atau Magang di BKD DIY.'}
        </p>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-6 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-mint-dark px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-mint-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Semua Filter</span>
          </button>
        ) : isAuthenticated ? (
          <Link
            to="/isi-riwayat"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-sun px-5 py-2.5 text-sm font-semibold text-mint-deep transition-colors hover:bg-sun-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Isi Riwayat PKL</span>
          </Link>
        ) : (
          <Link
            to="/login"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-sun px-5 py-2.5 text-sm font-semibold text-mint-deep transition-colors hover:bg-sun-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Masuk untuk Isi Riwayat</span>
          </Link>
        )}
      </div>
    )
  }

  return (
    <motion.div
      variants={staggerGridVariants}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {items.map((item) => (
        <motion.div key={item.id} variants={fadeUpItemVariants}>
          <AlumniCard item={item} />
        </motion.div>
      ))}
    </motion.div>
  )
}
