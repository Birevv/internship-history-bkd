import { Link } from 'react-router-dom'
import { MapPin, PlayCircle, ShieldCheck } from 'lucide-react'

export default function Footer({ adminUser, onReplayIntro }) {
  return (
    <footer className="mt-auto border-t border-mint-light/70 bg-white print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-start gap-3">
          <img
            src="/logo-bkd.png"
            alt="Logo Riwayat PKL BKD DIY"
            width="36"
            height="36"
            className="h-9 w-9 shrink-0 object-contain"
          />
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

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <p>&copy; 2026 Badan Kepegawaian Daerah DIY.</p>
          {onReplayIntro && (
            <button
              type="button"
              onClick={onReplayIntro}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-medium text-slate-500 transition-colors hover:bg-mint-soft hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-mint-dark"
            >
              <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Putar Intro</span>
            </button>
          )}
          <Link
            to={adminUser ? '/admin' : '/admin/login'}
            className="inline-flex min-h-9 items-center gap-1 rounded-md px-2 py-1 font-medium text-slate-500 transition-colors hover:bg-mint-soft hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-mint-dark"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{adminUser ? 'Dashboard Admin' : 'Admin BKD'}</span>
          </Link>
        </div>
      </div>
    </footer>
  )
}
