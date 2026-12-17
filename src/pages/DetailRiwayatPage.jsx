import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  FolderSearch,
  Loader2,
  Maximize2,
  Quote,
  Trash2,
} from 'lucide-react'
import LightboxModal from '../components/LightboxModal'
import {
  deleteRiwayatPkl,
  FALLBACK_PHOTO_URL,
  fetchRiwayatPklById,
  isSupabaseConfigured,
} from '../lib/supabase'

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

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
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

  const handleImageError = (event) => {
    if (event.currentTarget.src !== FALLBACK_PHOTO_URL) {
      event.currentTarget.src = FALLBACK_PHOTO_URL
    }
  }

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
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-mint-light/80 bg-white px-4 py-2 text-sm font-semibold text-mint-deep transition-colors hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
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
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Hapus Riwayat</span>
          </button>
        )}
      </div>

      {isAdmin && alumni && confirmDeleteOpen && (
        <div
          role="alertdialog"
          aria-labelledby="delete-confirm-title"
          className="mb-6 rounded-2xl border border-red-200 bg-red-50/90 p-5"
        >
          <h2
            id="delete-confirm-title"
            className="font-display text-base font-bold text-red-900"
          >
            Hapus riwayat PKL {alumni.nama}?
          </h2>
          <p className="mt-1 text-sm text-red-800">
            Data riwayat dari <span className="font-semibold">{alumni.instansi}</span>{' '}
            beserta foto penarikannya akan dihapus permanen dan tidak dapat dikembalikan.
          </p>

          {deleteError && (
            <p className="mt-2 text-xs font-semibold text-red-700">{deleteError}</p>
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

      {isLoading ? (
        <div
          aria-busy="true"
          className="overflow-hidden rounded-2xl border border-mint-light/70 bg-white"
        >
          <div className="aspect-video w-full animate-pulse bg-mint-soft" />
          <div className="space-y-4 p-6 sm:p-8">
            <div className="flex gap-2">
              <div className="h-6 w-32 animate-pulse rounded-lg bg-mint-soft" />
              <div className="h-6 w-24 animate-pulse rounded-lg bg-mint-soft" />
            </div>
            <div className="h-8 w-2/3 animate-pulse rounded bg-mint-soft" />
            <div className="h-5 w-1/2 animate-pulse rounded bg-surface" />
            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
              <div className="h-20 animate-pulse rounded-xl bg-surface" />
              <div className="h-20 animate-pulse rounded-xl bg-surface" />
            </div>
            <div className="h-28 animate-pulse rounded-xl bg-mint-soft/50" />
          </div>
        </div>
      ) : fetchError ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-white p-8 text-center"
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
        <div className="rounded-2xl border border-mint-light/70 bg-white p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mint-soft text-mint-dark">
            <FolderSearch className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-xl font-bold text-slate-900">
            Riwayat Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Data riwayat PKL yang kamu cari tidak tersedia atau tautannya sudah
            tidak valid.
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
        <article className="overflow-hidden rounded-2xl border border-mint-light/70 bg-white shadow-xs">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Perbesar foto penarikan ${alumni.nama}`}
            className="group relative block aspect-video w-full cursor-pointer overflow-hidden bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-mint-dark"
          >
            <img
              src={alumni.foto_url || FALLBACK_PHOTO_URL}
              alt={`Foto bersama penarikan PKL ${alumni.nama} dari ${alumni.instansi}`}
              onError={handleImageError}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900/75 px-3.5 py-2 text-xs font-semibold text-white transition-colors group-hover:bg-slate-900">
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Perbesar Foto</span>
            </span>
          </button>

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-lg bg-sun px-3 py-1 text-xs font-semibold text-mint-deep">
                {alumni.divisi}
              </span>
              <span className="inline-flex items-center rounded-lg bg-mint-soft px-3 py-1 text-xs font-semibold text-mint-deep">
                {alumni.jenjang}
              </span>
              <span className="inline-flex items-center rounded-lg border border-mint-light/80 bg-surface px-2.5 py-1 text-xs font-bold text-slate-700">
                {alumni.tahun}
              </span>
            </div>

            <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {alumni.nama}
            </h1>
            <p className="mt-1.5 flex items-center gap-2 text-base font-medium text-mint-dark">
              <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{alumni.instansi}</span>
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-mint-light/70 bg-surface p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Calendar className="h-4 w-4 text-mint-dark" aria-hidden="true" />
                  <span>Periode PKL</span>
                </p>
                <p className="mt-1.5 font-display text-base font-bold text-mint-deep">
                  {alumni.periode_label}
                </p>
              </div>

              <div className="rounded-xl border border-mint-light/70 bg-surface p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Clock className="h-4 w-4 text-mint-dark" aria-hidden="true" />
                  <span>Total Durasi</span>
                </p>
                <p className="mt-1.5 font-display text-base font-bold text-mint-deep">
                  {alumni.durasi_label}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Quote className="h-4 w-4 text-mint-dark" aria-hidden="true" />
                <span>Kesan &amp; Pesan PKL</span>
              </p>
              <blockquote className="mt-2 rounded-xl border border-mint-light/70 bg-mint-soft/45 p-5 text-base leading-relaxed text-slate-700">
                &ldquo;{alumni.kesan}&rdquo;
              </blockquote>
            </div>
          </div>
        </article>
      )}

      {alumni && lightboxOpen && (
        <LightboxModal
          photoUrl={alumni.foto_url}
          nama={alumni.nama}
          instansi={alumni.instansi}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </section>
  )
}
