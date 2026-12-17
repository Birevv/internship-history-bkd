import { GraduationCap, MapPin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-mint-light/70 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint-soft text-mint-deep">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-sm font-bold text-mint-deep">
              Riwayat PKL/Magang BKD DIY
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-mint-dark" aria-hidden="true" />
              <span>Jl. Kyai Mojo No.56, Yogyakarta</span>
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          &copy; 2026 Badan Kepegawaian Daerah DIY.
        </p>
      </div>
    </footer>
  )
}
