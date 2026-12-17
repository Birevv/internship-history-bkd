import { Link } from 'react-router-dom'
import { MapPin, Plus, RotateCcw } from 'lucide-react'
import { CoverHeritageWatermark, KeratonCorners } from './BookOrnaments'

export default function BookBackCover({ onBackToCover, className = '' }) {
  return (
    <div
      className={`relative flex h-full min-h-[540px] w-full flex-col justify-between overflow-hidden border border-sun/40 bg-linear-to-br from-mint-deep via-[#18511C] to-[#0F3813] p-7 text-center text-white shadow-xl sm:min-h-[600px] sm:p-10 ${
        className || 'rounded-2xl'
      }`}
    >
      {/* Efek tulang buku di tepi kanan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-linear-to-l from-black/35 via-white/10 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-xl border border-sun/35 sm:inset-4"
      />
      <KeratonCorners className="text-sun/80" />
      <CoverHeritageWatermark />

      <div className="relative z-10 pt-2">
        <p className="text-[11px] font-bold tracking-[0.22em] text-sun/90 uppercase">
          Penutup Arsip
        </p>
      </div>

      <div className="relative z-10 my-auto flex flex-col items-center py-6">
        <img
          src="/logo-bkd.png"
          alt="Logo BKD DIY"
          width="56"
          height="56"
          className="h-14 w-14 object-contain"
        />
        <h2 className="mt-4 font-display text-2xl font-extrabold text-white">
          Terima Kasih, Alumni BKD DIY
        </h2>
        <p className="mt-3 max-w-xs text-sm leading-relaxed text-mint-soft/90">
          Pernah melaksanakan PKL atau Magang di BKD DIY? Tambahkan ceritamu
          agar tercatat di halaman berikutnya.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/isi-riwayat"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-sun px-5 py-2.5 text-sm font-bold text-mint-deep transition-colors hover:bg-sun-hover focus-visible:outline-2 focus-visible:outline-sun"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Isi Riwayat PKL</span>
          </Link>
          <button
            type="button"
            onClick={onBackToCover}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-sun/40 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-sun"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Ke Sampul Depan</span>
          </button>
        </div>
      </div>

      <div className="relative z-10 space-y-1 text-xs text-mint-light/90">
        <p className="inline-flex items-center justify-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-sun" aria-hidden="true" />
          <span>Jl. Kyai Mojo No.56, Yogyakarta</span>
        </p>
        <p>&copy; 2026 Badan Kepegawaian Daerah DIY</p>
      </div>
    </div>
  )
}
