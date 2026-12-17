import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  FolderSearch,
  ImageOff,
  Loader2,
  Maximize2,
  Trash2,
} from 'lucide-react'
import LightboxModal from '../components/LightboxModal'
import {
  deleteRiwayatPkl,
  FALLBACK_PHOTO_URL,
  fetchRiwayatPklById,
  isSupabaseConfigured,
} from '../lib/supabase'
import { formatFullDate } from '../utils/dateHelper'
import {
  fadeUpItemVariants,
  heroContainerVariants,
  heroItemVariants,
  imageRevealVariants,
  staggerGridVariants,
  VIEWPORT_ONCE,
} from '../utils/motion'

function RelatedAlumniCard({ item, featured = false }) {
  const photoSrc = item.foto_url || FALLBACK_PHOTO_URL
  const detailPath = `/riwayat/${item.id}`

  const handleImageError = (event) => {
    if (event.currentTarget.src !== FALLBACK_PHOTO_URL) {
      event.currentTarget.src = FALLBACK_PHOTO_URL
    }
  }

  if (featured) {
    return (
      <Link
        to={detailPath}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-mint-light/70 bg-white transition-colors hover:border-mint-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
      >
        <div className="relative aspect-16/10 w-full overflow-hidden bg-mint-soft">
          <img
            src={photoSrc}
            alt={`Dokumentasi PKL ${item.nama} dari ${item.instansi}`}
            loading="lazy"
            decoding="async"
            onError={handleImageError}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute top-3 left-3 rounded-md bg-sun px-2.5 py-1 text-xs font-semibold text-mint-deep">
            {item.divisi}
          </span>
        </div>
        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {item.periode_label} &middot; {item.durasi_label}
            </p>
            <h3 className="mt-1.5 font-display text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-mint-deep">
              {item.nama}
            </h3>
            <p className="mt-0.5 text-sm font-medium text-mint-dark">
              {item.instansi}
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-mint-deep">
            <span>Lihat Profil</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </Link>
    )
  }

  return (
    <Link
      to={detailPath}
      className="group flex flex-col gap-4 rounded-xl border border-mint-light/70 bg-white p-4 transition-colors hover:border-mint-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark sm:flex-row sm:items-center"
    >
      <div className="relative aspect-16/10 w-full shrink-0 overflow-hidden rounded-lg bg-mint-soft sm:aspect-4/3 sm:w-40">
        <img
          src={photoSrc}
          alt={`Dokumentasi PKL ${item.nama} dari ${item.instansi}`}
          loading="lazy"
          decoding="async"
          onError={handleImageError}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <div className="min-w-0 flex-1">
        <span className="inline-block rounded-md bg-sun-light px-2 py-0.5 text-xs font-semibold text-mint-deep">
          {item.divisi}
        </span>
        <h3 className="mt-1.5 truncate font-display text-base font-bold text-slate-900 transition-colors group-hover:text-mint-deep">
          {item.nama}
        </h3>
        <p className="mt-0.5 truncate text-sm font-medium text-mint-dark">
          {item.instansi}
        </p>
        <p className="mt-1.5 text-xs text-slate-500">
          {item.periode_label} &middot; {item.tahun}
        </p>
      </div>
    </Link>
  )
}

export default function DetailRiwayatPage({
  riwayatList,
  listLoading,
  isAdmin,
  onDeleted,
}) {
  const { id } = useParams()
  const navigate = useNavigate()

  const cachedAlumni = riwayatList.find((item) => item.id === id) ?? null

  const [fetchedAlumni, setFetchedAlumni] = useState(null)
  const [fetching, setFetching] = useState(!cachedAlumni && isSupabaseConfigured)
  const [fetchError, setFetchError] = useState('')
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [failedPhotoUrl, setFailedPhotoUrl] = useState('')

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [id])

  useEffect(() => {
    if (cachedAlumni || !id || !isSupabaseConfigured) {
      return undefined
    }

    let cancelled = false

    async function loadDetail() {
      try {
        const record = await fetchRiwayatPklById(id)
        if (!cancelled) {
          setFetchedAlumni(record)
        }
      } catch (err) {
        if (!cancelled) {
          setFetchError(
            err instanceof Error
              ? err.message
              : 'Terjadi kendala saat memuat detail riwayat.',
          )
        }
      } finally {
        if (!cancelled) {
          setFetching(false)
        }
      }
    }

    loadDetail()

    return () => {
      cancelled = true
    }
  }, [cachedAlumni, id])

  const alumni = cachedAlumni || fetchedAlumni
  const isLoading = !alumni && (listLoading || fetching)

  const otherAlumni = useMemo(() => {
    if (!riwayatList || riwayatList.length === 0) return []
    return riwayatList.filter((item) => item.id !== id).slice(0, 3)
  }, [riwayatList, id])

  const hasValidPhoto = Boolean(
    alumni?.foto_url && alumni.foto_url !== failedPhotoUrl,
  )

  const handleConfirmDelete = async () => {
    if (!alumni || deleting) return
    setDeleting(true)
    setDeleteError('')

    try {
      await deleteRiwayatPkl(alumni)
      onDeleted?.(alumni)
      navigate('/')
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'Gagal menghapus riwayat PKL. Pastikan akun Anda memiliki akses admin.',
      )
      setDeleting(false)
    }
  }

  return (
    <div className="relative overflow-hidden bg-surface">
      {/* Ornamen Batik Kawung sangat halus di puncak halaman sebagai karakter Yogyakarta */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-52 overflow-hidden opacity-[0.045]"
      >
        <svg className="h-full w-full text-mint-deep" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="detail-kawung"
              width="52"
              height="52"
              patternUnits="userSpaceOnUse"
            >
              <ellipse
                cx="26"
                cy="13"
                rx="6.5"
                ry="11.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <ellipse
                cx="26"
                cy="39"
                rx="6.5"
                ry="11.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <ellipse
                cx="13"
                cy="26"
                rx="11.5"
                ry="6.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <ellipse
                cx="39"
                cy="26"
                rx="11.5"
                ry="6.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <circle cx="26" cy="26" r="2.2" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#detail-kawung)" />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-8 sm:pb-20 lg:px-8">
        {/* Baris Breadcrumb, Tombol Kembali & Aksi Admin */}
        <div className="flex flex-col gap-3 border-b border-mint-light/60 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 sm:text-sm">
              <li>
                <Link
                  to="/"
                  className="rounded px-1 py-0.5 transition-colors hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-mint-dark"
                >
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true" className="text-mint-light">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li>
                <Link
                  to="/#galeri"
                  className="rounded px-1 py-0.5 transition-colors hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-mint-dark"
                >
                  Galeri Alumni
                </Link>
              </li>
              <li aria-hidden="true" className="text-mint-light">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li
                aria-current="page"
                className="truncate font-semibold text-mint-deep"
              >
                Detail Alumni
              </li>
            </ol>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/#galeri"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-mint-light/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-mint-deep transition-colors hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Galeri</span>
            </Link>

            {isAdmin && alumni && !confirmDeleteOpen && (
              <button
                type="button"
                onClick={() => {
                  setDeleteError('')
                  setConfirmDeleteOpen(true)
                }}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 sm:text-sm"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Hapus Riwayat</span>
              </button>
            )}
          </div>
        </div>

        {/* Panel Konfirmasi Hapus Khusus Admin */}
        {isAdmin && alumni && confirmDeleteOpen && (
          <div
            role="alertdialog"
            aria-labelledby="delete-confirm-title"
            className="mt-6 rounded-xl border border-red-200 bg-red-50/95 p-5"
          >
            <h2
              id="delete-confirm-title"
              className="font-display text-base font-bold text-red-900"
            >
              Hapus riwayat PKL {alumni.nama}?
            </h2>
            <p className="mt-1 text-sm text-red-800">
              Data riwayat dari{' '}
              <span className="font-semibold">{alumni.instansi}</span> beserta
              foto penarikannya akan dihapus permanen dan tidak dapat
              dikembalikan.
            </p>

            {deleteError && (
              <p className="mt-2 text-xs font-semibold text-red-700">
                {deleteError}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
              >
                {deleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Ya, Hapus Permanen</span>
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteOpen(false)}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div aria-busy="true" className="mt-8 space-y-10">
            <div className="space-y-3">
              <div className="h-4 w-40 animate-pulse rounded bg-mint-soft" />
              <div className="h-11 w-2/3 animate-pulse rounded bg-mint-soft" />
              <div className="h-5 w-1/2 animate-pulse rounded bg-white" />
            </div>
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="aspect-16/10 animate-pulse rounded-xl bg-mint-soft lg:col-span-8" />
              <div className="space-y-4 lg:col-span-4">
                <div className="h-12 animate-pulse rounded bg-white" />
                <div className="h-12 animate-pulse rounded bg-white" />
                <div className="h-12 animate-pulse rounded bg-white" />
                <div className="h-12 animate-pulse rounded bg-white" />
              </div>
            </div>
          </div>
        ) : fetchError ? (
          <div
            role="alert"
            className="mx-auto mt-12 max-w-xl rounded-xl border border-red-200 bg-white p-8 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
              Gagal Memuat Detail Riwayat
            </h1>
            <p className="mt-2 text-sm text-slate-600">{fetchError}</p>
            <Link
              to="/"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-mint-dark px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-mint-deep"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>
        ) : !alumni ? (
          <div className="mx-auto mt-12 max-w-xl rounded-xl border border-mint-light/70 bg-white p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-mint-soft text-mint-dark">
              <FolderSearch className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
              Riwayat Tidak Ditemukan
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Data profil alumni yang kamu cari tidak tersedia atau tautannya
              sudah tidak valid.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-mint-dark px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-mint-deep"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Galeri Alumni</span>
            </Link>
          </div>
        ) : (
          <article className="mt-8 sm:mt-10">
            {/* 1. HERO PROFIL ALUMNI (Editorial Typography) */}
            <motion.header
              variants={heroContainerVariants}
              initial="hidden"
              animate="visible"
              className="max-w-4xl"
            >
              <motion.div
                variants={heroItemVariants}
                className="flex flex-wrap items-center gap-3 text-xs font-semibold tracking-wide text-mint-dark sm:text-sm"
              >
                <span>Profil Alumni</span>
                <span aria-hidden="true" className="h-0.5 w-8 bg-sun" />
                <span className="tabular-nums">Angkatan {alumni.tahun}</span>
              </motion.div>

              <motion.h1
                variants={heroItemVariants}
                className="mt-3 wrap-break-word font-display text-3xl leading-[1.12] font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
              >
                {alumni.nama}
              </motion.h1>

              <motion.div
                variants={heroItemVariants}
                className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm sm:text-base"
              >
                <p className="font-semibold text-mint-deep">{alumni.instansi}</p>
                <span aria-hidden="true" className="text-mint-light">
                  &bull;
                </span>
                <span className="inline-flex items-center rounded-md bg-sun px-2.5 py-0.5 text-xs font-semibold text-mint-deep sm:text-sm">
                  {alumni.divisi}
                </span>
                <span aria-hidden="true" className="text-mint-light">
                  &bull;
                </span>
                <span className="font-medium text-slate-600">
                  {alumni.jenjang}
                </span>
              </motion.div>
            </motion.header>

            {/* 2. DOKUMENTASI UTAMA (8 kolom) + INFORMASI PKL EDITORIAL (4 kolom) */}
            <section
              aria-label="Dokumentasi dan informasi pelaksanaan PKL"
              className="mt-8 grid grid-cols-1 gap-8 sm:mt-10 lg:grid-cols-12 lg:items-start lg:gap-12"
            >
              {/* Galeri Dokumentasi */}
              <motion.div
                variants={imageRevealVariants}
                initial="hidden"
                animate="visible"
                className="lg:col-span-8"
              >
                {hasValidPhoto ? (
                  <figure>
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      aria-label={`Perbesar foto dokumentasi penarikan ${alumni.nama}`}
                      className="group relative block aspect-16/10 w-full cursor-pointer overflow-hidden rounded-xl border border-mint-light/70 bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
                    >
                      <img
                        src={alumni.foto_url}
                        alt={`Dokumentasi penarikan PKL ${alumni.nama} dari ${alumni.instansi}`}
                        fetchPriority="high"
                        decoding="async"
                        onError={() => setFailedPhotoUrl(alumni.foto_url)}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-900/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      />
                      <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/75 px-3.5 py-2 text-xs font-semibold text-white transition-all duration-200 sm:opacity-0 sm:translate-y-1 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-visible:translate-y-0 sm:group-focus-visible:opacity-100">
                        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Perbesar Foto</span>
                      </span>
                    </button>
                    <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 sm:text-sm">
                      <span>
                        Dokumentasi penarikan PKL {alumni.nama} ({alumni.instansi})
                      </span>
                      <span className="font-medium text-mint-dark">
                        {alumni.periode_label}
                      </span>
                    </figcaption>
                  </figure>
                ) : (
                  <div className="flex aspect-16/10 w-full flex-col items-center justify-center rounded-xl border border-dashed border-mint-light bg-mint-soft/35 p-8 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-mint-dark">
                      <ImageOff className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <p className="mt-4 font-display text-base font-bold text-mint-deep">
                      Belum Ada Foto Dokumentasi
                    </p>
                    <p className="mt-1 max-w-sm text-sm leading-relaxed text-slate-600">
                      Peserta ini belum mengunggah foto bersama penarikan PKL di
                      BKD DIY.
                    </p>
                  </div>
                )}
              </motion.div>

              {/* Informasi Pelaksanaan PKL (Editorial Specification List) */}
              <motion.aside
                variants={fadeUpItemVariants}
                initial="hidden"
                animate="visible"
                className="lg:col-span-4"
              >
                <h2 className="font-display text-sm font-bold tracking-wide text-mint-deep">
                  Informasi Pelaksanaan PKL
                </h2>

                <dl className="mt-4 divide-y divide-mint-light/70 border-y border-mint-light/70">
                  <div className="py-3.5">
                    <dt className="text-xs font-medium text-slate-500">
                      Tanggal Mulai
                    </dt>
                    <dd className="mt-1 font-display text-sm font-bold text-slate-900 sm:text-base">
                      {formatFullDate(alumni.tgl_mulai)}
                    </dd>
                  </div>

                  <div className="py-3.5">
                    <dt className="text-xs font-medium text-slate-500">
                      Tanggal Selesai
                    </dt>
                    <dd className="mt-1 font-display text-sm font-bold text-slate-900 sm:text-base">
                      {formatFullDate(alumni.tgl_selesai)}
                    </dd>
                  </div>

                  <div className="py-3.5">
                    <dt className="text-xs font-medium text-slate-500">
                      Total Durasi
                    </dt>
                    <dd className="mt-1 font-display text-base font-extrabold text-mint-deep">
                      {alumni.durasi_label}
                    </dd>
                  </div>

                  <div className="py-3.5">
                    <dt className="text-xs font-medium text-slate-500">
                      Divisi Penempatan
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900">
                      {alumni.divisi}
                    </dd>
                  </div>

                  <div className="py-3.5">
                    <dt className="text-xs font-medium text-slate-500">
                      Asal Institusi Pendidikan
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900">
                      {alumni.instansi}
                    </dd>
                  </div>

                  <div className="py-3.5">
                    <dt className="text-xs font-medium text-slate-500">
                      Jenjang Pendidikan
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900">
                      {alumni.jenjang}
                    </dd>
                  </div>
                </dl>
              </motion.aside>
            </section>

            {/* 3. KESAN DAN PESAN ALUMNI (Editorial Pull-Quote) */}
            <motion.section
              aria-labelledby="kesan-heading"
              variants={fadeUpItemVariants}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="mt-12 border-y border-mint-light/70 py-10 sm:mt-16 sm:py-14"
            >
              <div className="max-w-4xl">
                <h2
                  id="kesan-heading"
                  className="text-xs font-semibold tracking-wide text-mint-dark sm:text-sm"
                >
                  Kesan &amp; Pesan Selama PKL
                </h2>

                <blockquote className="mt-5 border-l-4 border-sun pl-5 sm:pl-8">
                  <p className="wrap-break-word font-display text-xl leading-relaxed font-medium text-slate-800 sm:text-2xl lg:text-[1.65rem] lg:leading-normal">
                    &ldquo;{alumni.kesan}&rdquo;
                  </p>
                  <footer className="mt-5 text-sm font-medium text-slate-600">
                    <span className="font-bold text-mint-deep">
                      {alumni.nama}
                    </span>
                    <span className="mx-2 text-mint-light">&middot;</span>
                    <span>{alumni.instansi}</span>
                    <span className="mx-2 text-mint-light">&middot;</span>
                    <span>{alumni.periode_label}</span>
                  </footer>
                </blockquote>
              </div>
            </motion.section>

            {/* 4. ALUMNI LAINNYA (Asymmetric Editorial Related Profiles, Maks 3) */}
            {otherAlumni.length > 0 && (
              <motion.section
                aria-labelledby="alumni-lainnya-heading"
                variants={staggerGridVariants}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT_ONCE}
                className="mt-12 sm:mt-16"
              >
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-mint-dark">
                      Arsip Peserta Lainnya
                    </p>
                    <h2
                      id="alumni-lainnya-heading"
                      className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900"
                    >
                      Alumni PKL BKD DIY Lainnya
                    </h2>
                  </div>

                  <Link
                    to="/#galeri"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-mint-deep transition-colors hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
                  >
                    <span>Lihat Semua Galeri</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>

                {otherAlumni.length === 1 ? (
                  <div className="mt-6 max-w-2xl">
                    <RelatedAlumniCard item={otherAlumni[0]} />
                  </div>
                ) : otherAlumni.length === 2 ? (
                  <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                    {otherAlumni.map((item) => (
                      <RelatedAlumniCard key={item.id} item={item} featured />
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-6">
                      <RelatedAlumniCard item={otherAlumni[0]} featured />
                    </div>
                    <div className="flex flex-col justify-between gap-5 lg:col-span-6">
                      <RelatedAlumniCard item={otherAlumni[1]} />
                      <RelatedAlumniCard item={otherAlumni[2]} />
                    </div>
                  </div>
                )}
              </motion.section>
            )}
          </article>
        )}

        <AnimatePresence>
          {alumni && hasValidPhoto && lightboxOpen && (
            <LightboxModal
              photoUrl={alumni.foto_url}
              nama={alumni.nama}
              instansi={alumni.instansi}
              onClose={() => setLightboxOpen(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
