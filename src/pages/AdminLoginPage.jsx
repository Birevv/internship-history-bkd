import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from 'lucide-react'
import { signInAdmin } from '../lib/supabase'

export default function AdminLoginPage({ adminUser, onLoginSuccess }) {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      const user = await signInAdmin(email, password)
      onLoginSuccess(user)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal masuk sebagai admin. Periksa kembali kredensial Anda.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (adminUser) {
    return <Navigate to="/admin" replace />
  }

  return (
    <section className="mx-auto max-w-md px-4 py-10 sm:px-6 sm:py-16">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-mint-light/80 bg-white px-4 py-2 text-sm font-semibold text-mint-deep transition-colors hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Galeri</span>
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-mint-light/80 bg-white shadow-xs">
        <div className="border-b border-mint-light/70 bg-mint-soft px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-deep text-sun">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-xl font-bold text-mint-deep">
                Login Admin BKD DIY
              </h1>
              <p className="text-xs text-slate-600">
                Khusus pengelola untuk menghapus data riwayat yang keliru.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-6">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-semibold text-slate-800"
              >
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                disabled={submitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@bkd.jogjaprov.go.id"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-mint-light/90 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none disabled:bg-slate-50"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-slate-800"
              >
                Kata Sandi
              </label>
              <div className="relative mt-1.5 flex items-center">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  disabled={submitting}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="min-h-11 w-full rounded-xl border border-mint-light/90 bg-white py-2 pr-11 pl-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none disabled:bg-slate-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
                  }
                  className="absolute right-1.5 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-mint-soft hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-mint-dark"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-mint-dark px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-mint-deep disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <span>Masuk sebagai Admin</span>
              )}
            </button>

            <p className="border-t border-mint-light/60 pt-4 text-center text-xs text-slate-600">
              Peserta PKL atau Magang?{' '}
              <Link
                to="/login"
                className="font-semibold text-mint-deep underline underline-offset-2 hover:text-mint-dark focus-visible:outline-2 focus-visible:outline-mint-dark"
              >
                Masuk melalui halaman Login Peserta
              </Link>
            </p>
          </form>
      </div>
    </section>
  )
}
