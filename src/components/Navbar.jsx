import { useState } from 'react'
import { GraduationCap, Menu, Plus, X } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Galeri Alumni', href: '#galeri' },
  { label: 'Statistik', href: '#statistik' },
]

export default function Navbar({ onOpenForm }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleOpenForm = () => {
    setMobileMenuOpen(false)
    onOpenForm?.()
  }

  return (
    <header className="sticky top-0 z-40 border-b border-mint-light/70 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a
          href="#beranda"
          className="group flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-deep text-sun transition-transform duration-150 group-hover:scale-[1.03]">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base font-bold tracking-tight text-mint-deep sm:text-lg">
              Riwayat PKL BKD DIY
            </span>
            <span className="text-xs font-medium text-slate-600">
              Badan Kepegawaian Daerah DIY
            </span>
          </span>
        </a>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-mint-soft hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenForm}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl bg-sun px-4 py-2 text-sm font-semibold text-mint-deep shadow-xs transition-colors hover:bg-sun-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Isi Riwayat PKL</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-mint-light/70 bg-white text-mint-deep transition-colors hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Navigasi mobile"
          className="border-t border-mint-light/70 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-mint-soft hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
