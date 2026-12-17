import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { LogIn, LogOut, Menu, Plus, ShieldCheck, User, X } from 'lucide-react'
import { getUserDisplayName } from '../lib/supabase'
import { EDITORIAL_EASE } from '../utils/motion'

const NAV_LINKS = [
  { label: 'Beranda', to: '/#beranda' },
  { label: 'Galeri Alumni', to: '/#galeri' },
  { label: 'Buku Riwayat', to: '/buku-riwayat' },
]

export default function Navbar({ currentUser, adminUser, onLogout }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()

  const isCreatePage = location.pathname === '/isi-riwayat'
  const isLoginPage = location.pathname === '/login'
  const displayName = getUserDisplayName(currentUser)

  return (
    <motion.header
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
      className="sticky top-0 z-40 border-b border-mint-light/30 bg-white/85 backdrop-blur-md print:hidden"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="group flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark sm:gap-3"
        >
          <img
            src="/logo-bkd.png"
            alt="Logo Riwayat PKL BKD DIY"
            width="40"
            height="40"
            className="h-9 w-9 shrink-0 object-contain transition-transform duration-150 group-hover:scale-[1.04] sm:h-10 sm:w-10"
          />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate font-display text-base font-bold tracking-tight text-mint-deep sm:text-lg">
              BKD DIY
            </span>
            <span className="hidden truncate text-xs font-medium text-slate-600 sm:block">
              Badan Kepegawaian Daerah
            </span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-mint-soft hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {adminUser && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="hidden min-h-11 items-center gap-1.5 rounded-xl border border-mint-light bg-mint-soft px-3.5 py-2 text-xs font-semibold text-mint-deep transition-colors hover:bg-mint-light/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark lg:inline-flex"
            >
              <ShieldCheck className="h-4 w-4 text-mint-dark" aria-hidden="true" />
              <span>Dashboard Admin</span>
            </Link>
          )}

          {currentUser ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  onLogout?.()
                }}
                aria-label={`Keluar dari akun ${displayName}`}
                title={`Masuk sebagai ${currentUser.email}`}
                className="hidden min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-mint-light/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark md:inline-flex"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="max-w-28 truncate">{displayName}</span>
              </button>

              <Link
                to="/isi-riwayat"
                aria-current={isCreatePage ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap shadow-xs transition-colors active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark sm:px-4 sm:text-sm ${
                  isCreatePage
                    ? 'bg-mint-deep text-sun'
                    : 'bg-sun text-mint-deep hover:bg-sun-hover'
                }`}
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Isi Riwayat</span>
                <span className="hidden sm:inline">Isi Riwayat PKL</span>
              </Link>
            </>
          ) : (
            <Link
              to="/login"
              aria-current={isLoginPage ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
              className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shadow-xs transition-colors active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark sm:px-4 sm:text-sm ${
                isLoginPage
                  ? 'bg-mint-deep text-sun'
                  : 'bg-sun text-mint-deep hover:bg-sun-hover'
              }`}
            >
              <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Masuk</span>
            </Link>
          )}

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

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Navigasi mobile"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="border-t border-mint-light/70 bg-white px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-mint-soft hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
                >
                  {item.label}
                </Link>
              ))}

              {adminUser && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-1 flex min-h-11 items-center gap-2 rounded-lg bg-mint-soft px-3 text-sm font-semibold text-mint-deep"
                >
                  <ShieldCheck className="h-4 w-4 text-mint-dark" aria-hidden="true" />
                  <span>Dashboard Admin</span>
                </Link>
              )}

              {currentUser ? (
                <div className="mt-1 border-t border-mint-light/60 pt-2">
                  <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-600">
                    <User className="h-3.5 w-3.5 shrink-0 text-mint-dark" aria-hidden="true" />
                    <span className="truncate font-medium">
                      {displayName} ({currentUser.email})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      onLogout?.()
                    }}
                    className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-lg px-3 text-left text-sm font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Keluar Akun</span>
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-1 flex min-h-11 items-center gap-2 rounded-lg border border-mint-light/80 bg-mint-soft/60 px-3 text-sm font-semibold text-mint-deep transition-colors hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
                >
                  <LogIn className="h-4 w-4 text-mint-dark" aria-hidden="true" />
                  <span>Masuk / Daftar Akun</span>
                </Link>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
