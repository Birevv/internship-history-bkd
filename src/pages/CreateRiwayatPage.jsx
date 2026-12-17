import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  GraduationCap,
  ImagePlus,
  Loader2,
  School,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react'
import {
  createRiwayatPkl,
  DIVISI_OPTIONS,
  JENJANG_OPTIONS,
  uploadFotoPenarikan,
  validatePhotoFile,
} from '../lib/supabase'
import {
  calculateDurationLabel,
  extractYear,
  formatPeriodeLabel,
  validateDateRange,
} from '../utils/dateHelper'

const MAX_KESAN_LENGTH = 400
const MIN_KESAN_LENGTH = 5

const INITIAL_FORM = {
  nama: '',
  instansi: '',
  jenjang: 'SMK/SMA',
  divisi: DIVISI_OPTIONS[0],
  tglMulai: '',
  tglSelesai: '',
  kesan: '',
  website: '', // honeypot anti-spam
}

export default function CreateRiwayatPage({
  currentUser,
  authReady = true,
  divisiList = [],
  jenjangList = [],
  divisiOptions = DIVISI_OPTIONS,
  jenjangOptions = JENJANG_OPTIONS,
  onCreated,
}) {
  const navigate = useNavigate()

  const resolvedDivisiOptions =
    divisiOptions.length > 0 ? divisiOptions : DIVISI_OPTIONS
  const resolvedJenjangOptions =
    jenjangOptions.length > 0 ? jenjangOptions : JENJANG_OPTIONS

  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    nama: currentUser?.user_metadata?.full_name?.trim() || '',
    jenjang: resolvedJenjangOptions[0],
    divisi: resolvedDivisiOptions[0],
  }))
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('')
  const [isDragging, setIsDragging] = useState(false)

  const fileInputRef = useRef(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl)
      }
    }
  }, [photoPreviewUrl])

  const dateValidation = useMemo(() => {
    if (!form.tglMulai || !form.tglSelesai) {
      return { valid: false, error: '' }
    }
    return validateDateRange(form.tglMulai, form.tglSelesai)
  }, [form.tglMulai, form.tglSelesai])

  const durasiPreview = useMemo(() => {
    if (!dateValidation.valid) return ''
    return calculateDurationLabel(form.tglMulai, form.tglSelesai)
  }, [dateValidation.valid, form.tglMulai, form.tglSelesai])

  const periodePreview = useMemo(() => {
    if (!dateValidation.valid) return ''
    return formatPeriodeLabel(form.tglMulai, form.tglSelesai)
  }, [dateValidation.valid, form.tglMulai, form.tglSelesai])

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
    if (submitError) setSubmitError('')
  }

  const handlePhotoSelected = (file) => {
    if (!file) return

    const validation = validatePhotoFile(file)
    if (!validation.valid) {
      setErrors((prev) => ({ ...prev, foto: validation.error }))
      return
    }

    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl)
    }

    const nextPreview = URL.createObjectURL(file)
    setPhotoFile(file)
    setPhotoPreviewUrl(nextPreview)
    setErrors((prev) => {
      const next = { ...prev }
      delete next.foto
      return next
    })
  }

  const handleRemovePhoto = () => {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl)
    }
    setPhotoFile(null)
    setPhotoPreviewUrl('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    if (submitting) return
    const droppedFile = event.dataTransfer.files?.[0]
    if (droppedFile) {
      handlePhotoSelected(droppedFile)
    }
  }

  const validateForm = () => {
    const nextErrors = {}

    const trimmedNama = form.nama.trim()
    if (!trimmedNama) {
      nextErrors.nama = 'Nama lengkap wajib diisi.'
    } else if (trimmedNama.length < 2) {
      nextErrors.nama = 'Nama lengkap minimal 2 karakter.'
    }

    const trimmedInstansi = form.instansi.trim()
    if (!trimmedInstansi) {
      nextErrors.instansi = 'Asal sekolah atau universitas wajib diisi.'
    } else if (trimmedInstansi.length < 2) {
      nextErrors.instansi = 'Nama instansi minimal 2 karakter.'
    }

    if (!resolvedJenjangOptions.includes(form.jenjang)) {
      nextErrors.jenjang = 'Pilih jenjang pendidikan.'
    }

    if (!resolvedDivisiOptions.includes(form.divisi)) {
      nextErrors.divisi = 'Pilih divisi penempatan di BKD DIY.'
    }

    const rangeCheck = validateDateRange(form.tglMulai, form.tglSelesai)
    if (!rangeCheck.valid) {
      nextErrors.tanggal = rangeCheck.error
    }

    const trimmedKesan = form.kesan.trim()
    if (!trimmedKesan) {
      nextErrors.kesan = 'Kesan dan pesan PKL wajib diisi (tidak boleh hanya spasi).'
    } else if (trimmedKesan.length < MIN_KESAN_LENGTH) {
      nextErrors.kesan = `Kesan dan pesan minimal ${MIN_KESAN_LENGTH} karakter.`
    } else if (trimmedKesan.length > MAX_KESAN_LENGTH) {
      nextErrors.kesan = `Kesan dan pesan maksimal ${MAX_KESAN_LENGTH} karakter.`
    }

    if (photoFile) {
      const photoCheck = validatePhotoFile(photoFile)
      if (!photoCheck.valid) {
        nextErrors.foto = photoCheck.error
      }
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitError('')

    if (form.website.trim()) {
      navigate('/')
      return
    }

    if (!validateForm()) return

    setSubmitting(true)
    try {
      let fotoUrl = null
      if (photoFile) {
        fotoUrl = await uploadFotoPenarikan(photoFile)
      }

      const matchedDivisi = divisiList.find(
        (item) => !item.isFallback && item.nama === form.divisi,
      )
      const matchedJenjang = jenjangList.find(
        (item) => !item.isFallback && item.nama === form.jenjang,
      )

      const payload = {
        nama: form.nama.trim(),
        instansi: form.instansi.trim(),
        jenjang: form.jenjang,
        jenjang_id: matchedJenjang?.id ?? null,
        divisi: form.divisi,
        divisi_id: matchedDivisi?.id ?? null,
        tgl_mulai: form.tglMulai,
        tgl_selesai: form.tglSelesai,
        periode_label: formatPeriodeLabel(form.tglMulai, form.tglSelesai),
        durasi_label: calculateDurationLabel(form.tglMulai, form.tglSelesai),
        tahun: extractYear(form.tglMulai, form.tglSelesai),
        kesan: form.kesan.trim(),
        foto_url: fotoUrl,
      }

      const createdRecord = await createRiwayatPkl(payload)
      onCreated(createdRecord)
      navigate('/')
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan data riwayat PKL. Silakan coba lagi.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const kesanCount = form.kesan.length

  if (!authReady) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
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

  if (!currentUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: '/isi-riwayat', reason: 'riwayat-required' }}
      />
    )
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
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
        {/* Header warna mint-soft */}
        <div className="border-b border-mint-light/70 bg-mint-soft px-6 py-6 sm:px-8">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-mint-deep sm:text-3xl">
            Isi Riwayat PKL / Magang
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Lengkapi data pelaksanaan PKL atau Magang kamu di Badan Kepegawaian
            Daerah DIY agar tercatat dalam galeri alumni.
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white/80 px-3 py-1.5 text-xs font-semibold text-mint-deep">
            <UserCheck className="h-3.5 w-3.5 text-mint-dark" aria-hidden="true" />
            <span>Masuk sebagai {currentUser.email}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8">
          {/* Honeypot tersembunyi */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="form-website">Website</label>
            <input
              id="form-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) => handleFieldChange('website', e.target.value)}
            />
          </div>

          {submitError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="space-y-6">
            {/* Nama & Instansi */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="input-nama"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Nama Lengkap <span className="text-red-600">*</span>
                </label>
                <input
                  id="input-nama"
                  type="text"
                  required
                  maxLength={120}
                  disabled={submitting}
                  value={form.nama}
                  onChange={(e) => handleFieldChange('nama', e.target.value)}
                  placeholder="Masukkan nama lengkap"
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-mint-light/90 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none disabled:bg-slate-50"
                />
                {errors.nama && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.nama}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="input-instansi"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Asal Sekolah / Universitas <span className="text-red-600">*</span>
                </label>
                <input
                  id="input-instansi"
                  type="text"
                  required
                  maxLength={150}
                  disabled={submitting}
                  value={form.instansi}
                  onChange={(e) => handleFieldChange('instansi', e.target.value)}
                  placeholder="Contoh: SMKN 1 Bantul / UGM"
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-mint-light/90 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none disabled:bg-slate-50"
                />
                {errors.instansi && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.instansi}
                  </p>
                )}
              </div>
            </div>

            {/* Jenjang Pendidikan (Radio Cards) */}
            <fieldset>
              <legend className="block text-sm font-semibold text-slate-800">
                Jenjang Pendidikan <span className="text-red-600">*</span>
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {resolvedJenjangOptions.map((option) => {
                  const selected = form.jenjang === option
                  const Icon = option.toLowerCase().includes('mahasiswa')
                    ? GraduationCap
                    : School
                  return (
                    <label
                      key={option}
                      className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-mint-dark ${
                        selected
                          ? 'border-mint-dark bg-mint-soft text-mint-deep'
                          : 'border-mint-light/80 bg-white text-slate-700 hover:bg-surface'
                      }`}
                    >
                      <input
                        type="radio"
                        name="jenjang"
                        value={option}
                        checked={selected}
                        disabled={submitting}
                        onChange={() => handleFieldChange('jenjang', option)}
                        className="sr-only"
                      />
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          selected
                            ? 'bg-mint-dark text-white'
                            : 'bg-surface text-mint-dark'
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span>{option}</span>
                    </label>
                  )
                })}
              </div>
              {errors.jenjang && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.jenjang}</p>
              )}
            </fieldset>

            {/* Divisi di BKD DIY */}
            <div>
              <label
                htmlFor="input-divisi"
                className="block text-sm font-semibold text-slate-800"
              >
                Divisi di BKD DIY <span className="text-red-600">*</span>
              </label>
              <select
                id="input-divisi"
                disabled={submitting}
                value={form.divisi}
                onChange={(e) => handleFieldChange('divisi', e.target.value)}
                className="mt-1.5 min-h-11 w-full cursor-pointer rounded-xl border border-mint-light/90 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50"
              >
                {resolvedDivisiOptions.map((divisi) => (
                  <option key={divisi} value={divisi}>
                    {divisi}
                  </option>
                ))}
              </select>
              {errors.divisi && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.divisi}</p>
              )}
            </div>

            {/* Tanggal Mulai & Tanggal Selesai + Auto-calc durasi */}
            <div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label
                    htmlFor="input-tgl-mulai"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Tanggal Mulai <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="input-tgl-mulai"
                    type="date"
                    required
                    disabled={submitting}
                    value={form.tglMulai}
                    onChange={(e) => {
                      handleFieldChange('tglMulai', e.target.value)
                      setErrors((prev) => {
                        const next = { ...prev }
                        delete next.tanggal
                        return next
                      })
                    }}
                    className="mt-1.5 min-h-11 w-full rounded-xl border border-mint-light/90 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none disabled:bg-slate-50"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="input-tgl-selesai"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Tanggal Selesai <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="input-tgl-selesai"
                    type="date"
                    required
                    min={form.tglMulai || undefined}
                    disabled={submitting}
                    value={form.tglSelesai}
                    onChange={(e) => {
                      handleFieldChange('tglSelesai', e.target.value)
                      setErrors((prev) => {
                        const next = { ...prev }
                        delete next.tanggal
                        return next
                      })
                    }}
                    className="mt-1.5 min-h-11 w-full rounded-xl border border-mint-light/90 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none disabled:bg-slate-50"
                  />
                </div>
              </div>

              {dateValidation.valid && (
                <div className="mt-3 flex flex-wrap items-center gap-4 rounded-xl border border-mint-light/70 bg-mint-soft/60 px-4 py-2.5 text-xs font-semibold text-mint-deep">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-mint-dark" aria-hidden="true" />
                    <span>Periode: {periodePreview}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-mint-dark" aria-hidden="true" />
                    <span>Durasi otomatis: {durasiPreview}</span>
                  </span>
                </div>
              )}

              {!dateValidation.valid && dateValidation.error && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                  {dateValidation.error}
                </p>
              )}

              {errors.tanggal && errors.tanggal !== dateValidation.error && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.tanggal}
                </p>
              )}
            </div>

            {/* Kesan & Pesan PKL */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="input-kesan"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Kesan &amp; Pesan PKL <span className="text-red-600">*</span>
                </label>
                <span
                  className={`text-xs font-medium ${
                    kesanCount >= MAX_KESAN_LENGTH ? 'text-red-600' : 'text-slate-500'
                  }`}
                >
                  {kesanCount}/{MAX_KESAN_LENGTH}
                </span>
              </div>
              <textarea
                id="input-kesan"
                rows={4}
                required
                maxLength={MAX_KESAN_LENGTH}
                disabled={submitting}
                value={form.kesan}
                onChange={(e) => handleFieldChange('kesan', e.target.value)}
                placeholder="Bagikan pengalaman, hal yang dipelajari, atau pesan untuk tim BKD DIY..."
                className="mt-1.5 w-full resize-y rounded-xl border border-mint-light/90 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none disabled:bg-slate-50"
              />
              {errors.kesan && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.kesan}</p>
              )}
            </div>

            {/* Upload Foto Bersama Penarikan */}
            <div>
              <span className="block text-sm font-semibold text-slate-800">
                Foto Bersama Penarikan{' '}
                <span className="text-xs font-normal text-slate-500">
                  (Opsional, JPG/PNG/WebP maks. 2 MB)
                </span>
              </span>

              <input
                ref={fileInputRef}
                id="input-foto"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={submitting}
                onChange={(e) => handlePhotoSelected(e.target.files?.[0])}
                className="sr-only"
              />

              {photoPreviewUrl ? (
                <div className="mt-2 overflow-hidden rounded-xl border border-mint-light/80 bg-surface">
                  <div className="aspect-video w-full overflow-hidden bg-mint-soft">
                    <img
                      src={photoPreviewUrl}
                      alt="Pratinjau foto penarikan yang dipilih"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                    <p className="min-w-0 flex-1 truncate text-xs font-medium text-slate-600">
                      {photoFile?.name}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-mint-light bg-white px-3 py-1 text-xs font-semibold text-mint-deep transition-colors hover:bg-mint-soft disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ganti</span>
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleRemovePhoto}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor="input-foto"
                  onDragOver={(e) => {
                    e.preventDefault()
                    if (!submitting) setIsDragging(true)
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                    isDragging
                      ? 'border-mint-dark bg-mint-soft'
                      : 'border-mint-light bg-surface hover:border-mint-dark hover:bg-mint-soft/50'
                  }`}
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-mint-dark shadow-xs">
                    <ImagePlus className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="mt-3 text-sm font-semibold text-mint-deep">
                    Klik untuk pilih foto atau seret ke sini
                  </span>
                  <span className="mt-1 text-xs text-slate-500">
                    Rasio ideal 16:9 (landscape) &middot; JPG, PNG, atau WebP maks. 2 MB
                  </span>
                </label>
              )}

              {errors.foto && (
                <p className="mt-1.5 text-xs font-medium text-red-600">{errors.foto}</p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-mint-light/60 pt-6 sm:flex-row sm:justify-end">
            <Link
              to="/"
              aria-disabled={submitting}
              onClick={(e) => {
                if (submitting) e.preventDefault()
              }}
              className={`inline-flex min-h-11 items-center justify-center rounded-xl border border-mint-light bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark ${
                submitting ? 'pointer-events-none opacity-50' : ''
              }`}
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-sun px-6 py-2.5 text-sm font-bold text-mint-deep shadow-xs transition-colors hover:bg-sun-hover disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Menyimpan Riwayat...</span>
                </>
              ) : (
                <span>Simpan Riwayat PKL</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
