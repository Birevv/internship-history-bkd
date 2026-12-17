import { BookOpen } from 'lucide-react'
import { CoverHeritageWatermark, KeratonCorners } from './BookOrnaments'

export default function BookCover({ totalAlumni, yearRangeLabel, onOpenBook }) {
  return (
    <div className="relative mx-auto flex min-h-[540px] w-full max-w-lg flex-col justify-between overflow-hidden rounded-2xl border border-sun/40 bg-linear-to-br from-mint-deep via-[#18511C] to-[#0F3813] p-7 text-center text-white shadow-xl sm:min-h-[600px] sm:p-10">
      {/* Efek tulang buku di tepi kiri */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-linear-to-r from-black/35 via-white/10 to-transparent"
      />

      {/* Bingkai ganda emas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-xl border border-sun/35 sm:inset-4"
      />
      <KeratonCorners className="text-sun/85" />
      <CoverHeritageWatermark />

      {/* Pita pembatas buku emas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-10 h-14 w-6 bg-sun shadow-sm"
        style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)' }}
      />

      <div className="relative z-10 pt-2">
        <p className="text-[11px] font-bold tracking-[0.24em] text-sun/95 uppercase">
          Arsip Digital Instansi
        </p>
      </div>

      <div className="relative z-10 my-auto flex flex-col items-center py-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-sun/45 bg-white/10 p-3 shadow-md backdrop-blur-xs sm:h-24 sm:w-24">
          <img
            src="/logo-bkd.png"
            alt="Logo BKD DIY"
            width="72"
            height="72"
            className="h-full w-full object-contain"
          />
        </div>

        <h1 className="mt-6 font-display text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl">
          Buku Riwayat
          <span className="mt-1 block text-sun">PKL &amp; Magang</span>
        </h1>

        <span
          aria-hidden="true"
          className="mt-4 h-0.5 w-20 rounded-full bg-sun/80"
        />

        <p className="mt-4 text-sm font-medium text-mint-soft/95 sm:text-base">
          Badan Kepegawaian Daerah
          <span className="block text-xs font-normal text-mint-light/90 sm:text-sm">
            Daerah Istimewa Yogyakarta
          </span>
        </p>

        <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-sun/30 bg-black/20 px-4 py-1.5 text-xs font-semibold text-mint-soft">
          <span>Edisi {yearRangeLabel}</span>
          <span aria-hidden="true" className="text-sun">
            &bull;
          </span>
          <span>{totalAlumni} Alumni Tercatat</span>
        </div>
      </div>

      <div className="relative z-10 pb-1">
        <button
          type="button"
          onClick={onOpenBook}
          className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-sun px-7 py-3 text-sm font-bold text-mint-deep shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-sun-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun sm:text-base"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Buka Buku</span>
        </button>
      </div>
    </div>
  )
}
