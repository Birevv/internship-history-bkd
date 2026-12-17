import { useEffect, useState } from 'react'
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
  MailCheck,
  ShieldCheck,
  UserPlus,
  LogIn,
} from 'lucide-react'
import {
  isSupabaseConfigured,
  signInUser,
  signUpUser,
} from '../lib/supabase'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function resolveSafeRedirect(locationState, searchParams) {
  const fromState = locationState?.from
  const fromQuery = searchParams.get('redirect')
  const candidate = fromState || fromQuery || '/isi-riwayat'
  if (typeof candidate !== 'string' || !candidate.startsWith('/') || candidate.startsWith('//')) {
    return '/isi-riwayat'
  }
  return candidate
}

export default function LoginPage({ currentUser, authReady, onAuthSuccess }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const redirectTo = resolveSafeRedirect(location.state, searchParams)
  const cameFromRiwayat =
    location.state?.reason === 'riwayat-required' ||
    redirectTo === '/isi-riwayat'

  const initialMode = searchParams.get('mode') === 'daftar' ? 'register' : 'login'
  const [mode, setMode] = useState(initialMode)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmationEmail, setConfirmationEmail] = useState('')

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const handleSwitchMode = (nextMode) => {
    if (submitting || nextMode === mode) return
    setMode(nextMode)
    setFieldErrors({})
    setFormError('')
    setConfirmationEmail('')
  }

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
    if (formError) setFormError('')
  }

  const validate = () => {
    const errors = {}
    const trimmedEmail = email.trim()

    if (mode === 'register') {
      const trimmedName = fullName.trim()
      if (!trimmedName) {
        errors.fullName = 'Nama lengkap wajib diisi.'
      } else if (trimmedName.length < 2) {
        errors.fullName = 'Nama lengkap minimal 2 karakter.'
      }
    }

    if (!trimmedEmail) {
      errors.email = 'Alamat email wajib diisi.'
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Format alamat email belum valid.'
    }

    if (!password) {
      errors.password = 'Kata sandi wajib diisi.'
    } else if (mode === 'register' && password.length < 6) {
      errors.password = 'Kata sandi minimal 6 karakter.'
    }

    if (mode === 'register') {
      if (!confirmPassword) {
        errors.confirmPassword = 'Konfirmasi kata sandi wajib diisi.'
      } else if (password !== confirmPassword) {
        errors.confirmPassword = 'Konfirmasi kata sandi tidak sama.'
      }
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    if (!isSupabaseConfigured) {
      setFormError(
        'Layanan autentikasi Supabase belum dikonfigurasi pada file .env.',
      )
      return
    }

    if (!validate()) return

    setSubmitting(true)
    try {
      if (mode === 'login') {
        const user = await signInUser(email, password)
        onAuthSuccess?.(user, 'login')
        navigate(redirectTo, { replace: true })
      } else {
        const result = await signUpUser({
          fullName,
          email,
          password,
        })

        if (result.needsEmailConfirmation) {
          setConfirmationEmail(email.trim())
          setPassword('')
          setConfirmPassword('')
        } else if (result.user) {
          onAuthSuccess?.(result.user, 'register')
          navigate(redirectTo, { replace: true })
        }
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Terjadi kendala saat memproses permintaan Anda. Silakan coba lagi.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (!authReady) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-center gap-2 rounded-2xl border border-mint-light/70 bg-white p-10 text-sm text-slate-600"
        >
          <Loader2 className="h-5 w-5 animate-spin text-mint-dark" aria-hidden="true" />
          <span>Memeriksa sesi akun...</span>
        </div>
      </section>
    )
  }

  if (currentUser) {
    return <Navigate to={redirectTo} replace />
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-mint-light/80 bg-white px-4 py-2 text-sm font-semibold text-mint-deep transition-colors hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Galeri</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Panel Konteks Institusi */}
        <div className="lg:col-span-5 lg:pt-2">
          <div className="flex items-center gap-3">
            <img
              src="/logo-bkd.png"
              alt="Logo Badan Kepegawaian Daerah DIY"
              width="48"
              height="48"
              className="h-12 w-12 shrink-0 object-contain"
            />
            <div>
              <p className="text-xs font-semibold text-mint-dark">
                Portal Peserta PKL &amp; Magang
              </p>
              <p className="font-display text-base font-bold text-mint-deep">
                BKD DIY
              </p>
            </div>
          </div>

          <h1 className="mt-5 font-display text-2xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Masuk untuk mengisi riwayat PKL dan Magang Anda
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Halaman ini terbuka bagi seluruh siswa SMK/SMA dan mahasiswa yang
            melaksanakan PKL atau Magang di Badan Kepegawaian Daerah DIY. Hanya
            pengguna yang telah masuk yang dapat mengirimkan data riwayat.
          </p>

          <ul className="mt-6 space-y-3 border-t border-mint-light/70 pt-5 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-mint-dark"
                aria-hidden="true"
              />
              <span>
                Catat periode penempatan, divisi, serta kesan dan pesan selama
                di BKD DIY.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-mint-dark"
                aria-hidden="true"
              />
              <span>
                Unggah foto bersama saat penarikan agar terdokumentasi di
                Galeri Alumni dan Buku Riwayat.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-mint-dark"
                aria-hidden="true"
              />
              <span>
                Melihat galeri dan membaca buku riwayat tetap terbuka untuk
                umum tanpa perlu masuk.
              </span>
            </li>
          </ul>
        </div>

        {/* Kartu Form Masuk / Daftar */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-mint-light/80 bg-white shadow-xs">
            {/* Switcher Tab Masuk / Daftar */}
            <div className="border-b border-mint-light/70 bg-mint-soft/70 p-2">
              <div
                role="tablist"
                aria-label="Pilihan akses akun"
                className="grid grid-cols-2 gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  id="tab-login"
                  aria-selected={mode === 'login'}
                  aria-controls="panel-auth-form"
                  onClick={() => handleSwitchMode('login')}
                  className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark ${
                    mode === 'login'
                      ? 'bg-mint-deep text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white/80 hover:text-mint-deep'
                  }`}
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>Masuk</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  id="tab-register"
                  aria-selected={mode === 'register'}
                  aria-controls="panel-auth-form"
                  onClick={() => handleSwitchMode('register')}
                  className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark ${
                    mode === 'register'
                      ? 'bg-mint-deep text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white/80 hover:text-mint-deep'
                  }`}
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Daftar Akun</span>
                </button>
              </div>
            </div>

            <div
              id="panel-auth-form"
              role="tabpanel"
              aria-labelledby={mode === 'login' ? 'tab-login' : 'tab-register'}
              className="p-6 sm:p-8"
            >
              {cameFromRiwayat && !confirmationEmail && (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-mint-light bg-mint-soft px-4 py-3 text-sm text-mint-deep">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-mint-dark"
                    aria-hidden="true"
                  />
                  <span>
                    Masuk atau daftar akun terlebih dahulu untuk membuka formulir
                    pengisian riwayat PKL/Magang.
                  </span>
                </div>
              )}

              {!isSupabaseConfigured && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-sun-light px-4 py-3 text-sm text-slate-800"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                    aria-hidden="true"
                  />
                  <span>
                    Konfigurasi Supabase belum tersedia pada file .env. Autentikasi
                    belum dapat digunakan.
                  </span>
                </div>
              )}

              {confirmationEmail ? (
                <div className="py-4 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-mint-soft text-mint-deep">
                    <MailCheck className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
                    Periksa Email Anda untuk Verifikasi
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                    Tautan konfirmasi telah dikirim ke{' '}
                    <strong className="font-semibold text-slate-900">
                      {confirmationEmail}
                    </strong>
                    . Setelah verifikasi selesai, silakan masuk untuk mengisi
                    riwayat PKL Anda.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('login')}
                    className="mt-6 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-mint-dark px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-mint-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>Lanjut ke Halaman Masuk</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {formError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{formError}</span>
                    </div>
                  )}

                  {mode === 'register' && (
                    <div>
                      <label
                        htmlFor="auth-fullname"
                        className="block text-sm font-semibold text-slate-800"
                      >
                        Nama Lengkap <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="auth-fullname"
                        type="text"
                        autoComplete="name"
                        required
                        maxLength={120}
                        disabled={submitting}
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value)
                          clearFieldError('fullName')
                        }}
                        placeholder="Masukkan nama lengkap Anda"
                        aria-invalid={Boolean(fieldErrors.fullName)}
                        className="mt-1.5 min-h-11 w-full rounded-xl border border-mint-light/90 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none disabled:bg-slate-50"
                      />
                      {fieldErrors.fullName && (
                        <p className="mt-1 text-xs font-medium text-red-600">
                          {fieldErrors.fullName}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Alamat Email <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      required
                      disabled={submitting}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        clearFieldError('email')
                      }}
                      placeholder="nama@email.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-mint-light/90 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none disabled:bg-slate-50"
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Kata Sandi <span className="text-red-600">*</span>
                    </label>
                    <div className="relative mt-1.5 flex items-center">
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={
                          mode === 'login' ? 'current-password' : 'new-password'
                        }
                        required
                        disabled={submitting}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value)
                          clearFieldError('password')
                        }}
                        placeholder={
                          mode === 'login'
                            ? 'Masukkan kata sandi'
                            : 'Minimal 6 karakter'
                        }
                        aria-invalid={Boolean(fieldErrors.password)}
                        className="min-h-11 w-full rounded-xl border border-mint-light/90 bg-white py-2 pr-11 pl-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none disabled:bg-slate-50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword
                            ? 'Sembunyikan kata sandi'
                            : 'Tampilkan kata sandi'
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
                    {fieldErrors.password && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.password}
                      </p>
                    )}
                  </div>

                  {mode === 'register' && (
                    <div>
                      <label
                        htmlFor="auth-confirm-password"
                        className="block text-sm font-semibold text-slate-800"
                      >
                        Konfirmasi Kata Sandi{' '}
                        <span className="text-red-600">*</span>
                      </label>
                      <div className="relative mt-1.5 flex items-center">
                        <input
                          id="auth-confirm-password"
                          type={showConfirmPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          required
                          disabled={submitting}
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value)
                            clearFieldError('confirmPassword')
                          }}
                          placeholder="Ulangi kata sandi"
                          aria-invalid={Boolean(fieldErrors.confirmPassword)}
                          className="min-h-11 w-full rounded-xl border border-mint-light/90 bg-white py-2 pr-11 pl-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none disabled:bg-slate-50"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          aria-label={
                            showConfirmPassword
                              ? 'Sembunyikan konfirmasi kata sandi'
                              : 'Tampilkan konfirmasi kata sandi'
                          }
                          className="absolute right-1.5 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-mint-soft hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-mint-dark"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                      {fieldErrors.confirmPassword && (
                        <p className="mt-1 text-xs font-medium text-red-600">
                          {fieldErrors.confirmPassword}
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !isSupabaseConfigured}
                    className={`mt-2 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold shadow-xs transition-colors disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark ${
                      mode === 'login'
                        ? 'bg-sun text-mint-deep hover:bg-sun-hover'
                        : 'bg-mint-dark text-white hover:bg-mint-deep'
                    }`}
                  >
                    {submitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>
                          {mode === 'login'
                            ? 'Memverifikasi akun...'
                            : 'Mendaftarkan akun...'}
                        </span>
                      </>
                    ) : (
                      <span>
                        {mode === 'login'
                          ? cameFromRiwayat
                            ? 'Masuk untuk Isi Riwayat'
                            : 'Masuk ke Akun'
                          : 'Buat Akun Peserta'}
                      </span>
                    )}
                  </button>
                </form>
              )}

              <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-mint-light/60 pt-4 text-xs text-slate-600 sm:flex-row sm:items-center">
                <p>
                  {mode === 'login' ? (
                    <>
                      Belum memiliki akun?{' '}
                      <button
                        type="button"
                        onClick={() => handleSwitchMode('register')}
                        className="cursor-pointer font-semibold text-mint-deep underline underline-offset-2 hover:text-mint-dark focus-visible:outline-2 focus-visible:outline-mint-dark"
                      >
                        Daftar di sini
                      </button>
                    </>
                  ) : (
                    <>
                      Sudah memiliki akun?{' '}
                      <button
                        type="button"
                        onClick={() => handleSwitchMode('login')}
                        className="cursor-pointer font-semibold text-mint-deep underline underline-offset-2 hover:text-mint-dark focus-visible:outline-2 focus-visible:outline-mint-dark"
                      >
                        Masuk di sini
                      </button>
                    </>
                  )}
                </p>

                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1 font-semibold text-slate-600 transition-colors hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-mint-dark"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Login Admin</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
