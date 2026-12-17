import { Link } from 'react-router-dom'
import { ArrowUpRight, ImageOff, Maximize2 } from 'lucide-react'
import { formatFullDate } from '../../utils/dateHelper'
import { KawungTopStrip, KeratonCorners } from './BookOrnaments'

/**
 * Spread 2 Halaman untuk 1 Alumni (Desktop):
 * - Halaman Kiri: Profil, metadata PKL, dan Kesan & Pesan
 * - Halaman Kanan: Foto dokumentasi penarikan besar sebagai focal point
 */
export function BookAlumniSpread({
  alumni,
  alumniNumber,
  totalAlumni,
  onOpenLightbox,
}) {
  const hasPhoto = Boolean(alumni.foto_url)
  const leftPageNum = alumniNumber * 2 - 1
  const rightPageNum = alumniNumber * 2

  return (
    <div className="relative grid min-h-[600px] grid-cols-2 overflow-hidden rounded-2xl border border-mint-light/90 bg-[#FDFCF7] shadow-lg">
      {/* HALAMAN KIRI: Deskripsi, Profil & Kesan Pesan */}
      <article className="relative flex h-full flex-col justify-between border-r border-mint-light/70 bg-[#FDFCF7] text-slate-800">
        <KawungTopStrip id={`kawung-left-${alumniNumber}`} />

        <div className="flex flex-1 flex-col justify-between p-7 xl:p-9">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-mint-dark">
              <span>
                Profil Alumni &middot; Angkatan {alumni.tahun}
              </span>
              <span className="rounded-md bg-sun px-2.5 py-0.5 text-xs font-bold text-mint-deep">
                {alumni.divisi}
              </span>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                {alumni.jenjang}
              </p>
              <h2 className="mt-1 wrap-break-word font-display text-3xl leading-tight font-extrabold tracking-tight text-slate-900">
                {alumni.nama}
              </h2>
              <p className="mt-1.5 text-base font-semibold text-mint-deep">
                {alumni.instansi}
              </p>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-mint-light/70 py-4 text-xs">
              <div>
                <dt className="font-medium text-slate-500">Tanggal Mulai</dt>
                <dd className="mt-1 font-display text-sm font-bold text-slate-900">
                  {formatFullDate(alumni.tgl_mulai)}
                </dd>
              </div>
              <div className="border-l border-mint-light/70 pl-4">
                <dt className="font-medium text-slate-500">Tanggal Selesai</dt>
                <dd className="mt-1 font-display text-sm font-bold text-slate-900">
                  {formatFullDate(alumni.tgl_selesai)}
                </dd>
              </div>
              <div className="col-span-2 border-t border-mint-light/50 pt-3">
                <dt className="font-medium text-slate-500">Total Durasi PKL</dt>
                <dd className="mt-0.5 font-display text-base font-extrabold text-mint-deep">
                  {alumni.durasi_label}{' '}
                  <span className="text-xs font-medium text-slate-500">
                    ({alumni.periode_label})
                  </span>
                </dd>
              </div>
            </dl>

            <div className="mt-6">
              <p className="text-[11px] font-bold tracking-[0.16em] text-mint-dark uppercase">
                Kesan &amp; Pesan PKL
              </p>
              <blockquote className="mt-2.5 border-l-4 border-sun pl-4 text-[0.95rem] leading-relaxed text-slate-700">
                <p className="max-h-44 overflow-y-auto wrap-break-word pr-1">
                  &ldquo;{alumni.kesan}&rdquo;
                </p>
              </blockquote>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-mint-light/50 pt-3 text-xs font-medium text-slate-500">
            <Link
              to={`/riwayat/${alumni.id}`}
              className="inline-flex items-center gap-1 font-semibold text-mint-dark transition-colors hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-mint-dark"
            >
              <span>Buka Halaman Detail</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <span className="font-semibold text-mint-deep tabular-nums">
              {leftPageNum}
            </span>
          </div>
        </div>
      </article>

      {/* HALAMAN KANAN: Foto Dokumentasi Utama */}
      <div className="relative flex h-full flex-col justify-between bg-[#FAF8F0] text-slate-800">
        <KawungTopStrip id={`kawung-right-${alumniNumber}`} />

        <div className="flex flex-1 flex-col justify-between p-7 xl:p-9">
          <div className="flex items-center justify-between text-xs font-semibold text-mint-dark">
            <span>Dokumentasi Penarikan</span>
            <span className="tabular-nums text-slate-500">
              Alumni {alumniNumber} dari {totalAlumni}
            </span>
          </div>

          <div className="my-auto py-5">
            {hasPhoto ? (
              <figure className="relative rounded-xl border border-mint-light/80 bg-white p-3 shadow-xs">
                <KeratonCorners className="text-mint-dark/45" />
                <button
                  type="button"
                  onClick={() => onOpenLightbox(alumni)}
                  aria-label={`Perbesar foto dokumentasi ${alumni.nama}`}
                  className="group relative block aspect-4/3 w-full cursor-pointer overflow-hidden rounded-lg bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
                >
                  <img
                    src={alumni.foto_url}
                    alt={`Foto dokumentasi PKL ${alumni.nama} dari ${alumni.instansi}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-900/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/75 px-3 py-1.5 text-xs font-semibold text-white opacity-0 transition-all duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Perbesar Foto</span>
                  </span>
                </button>
                <figcaption className="mt-3 px-1 text-center text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-mint-deep">
                    {alumni.nama}
                  </span>{' '}
                  &middot; {alumni.instansi}
                  <span className="block text-[11px] text-slate-500">
                    {alumni.divisi} &middot; {alumni.periode_label}
                  </span>
                </figcaption>
              </figure>
            ) : (
              <div className="flex aspect-4/3 w-full flex-col items-center justify-center rounded-xl border border-dashed border-mint-light bg-mint-soft/35 p-8 text-center">
                <ImageOff className="h-7 w-7 text-mint-dark" aria-hidden="true" />
                <p className="mt-3 font-display text-sm font-bold text-mint-deep">
                  Belum Ada Foto Dokumentasi
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                  Peserta ini belum mengunggah foto bersama penarikan PKL di BKD
                  DIY.
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-mint-light/50 pt-3 text-xs font-medium text-slate-500">
            <span>Badan Kepegawaian Daerah DIY</span>
            <span className="font-semibold text-mint-deep tabular-nums">
              {rightPageNum}
            </span>
          </div>
        </div>
      </div>

      {/* Bayangan tulang buku di tengah */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 w-10 -translate-x-1/2 bg-linear-to-r from-black/8 via-transparent to-black/8"
      />
    </div>
  )
}

/**
 * Tampilan 1 Halaman Tunggal untuk Mobile (< 1024px)
 */
export default function BookAlumniPage({
  alumni,
  pageNumber,
  totalAlumniPages,
  onOpenLightbox,
}) {
  const hasPhoto = Boolean(alumni.foto_url)

  return (
    <article className="relative flex h-full flex-col justify-between bg-[#FDFCF7] text-slate-800">
      <KawungTopStrip id={`kawung-page-${pageNumber}`} />

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-7">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-mint-dark">
            <span className="truncate">
              Arsip PKL BKD DIY &middot; {alumni.tahun}
            </span>
            <span className="shrink-0 rounded bg-sun px-2 py-0.5 text-[11px] font-bold text-mint-deep">
              {alumni.divisi}
            </span>
          </div>

          <div className="mt-3">
            {hasPhoto ? (
              <button
                type="button"
                onClick={() => onOpenLightbox(alumni)}
                aria-label={`Perbesar foto dokumentasi ${alumni.nama}`}
                className="group relative block aspect-16/10 w-full cursor-pointer overflow-hidden rounded-lg border border-mint-light/80 bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
              >
                <img
                  src={alumni.foto_url}
                  alt={`Foto dokumentasi PKL ${alumni.nama} dari ${alumni.instansi}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-md bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white">
                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                  <span>Perbesar</span>
                </span>
              </button>
            ) : (
              <div className="flex aspect-16/10 w-full flex-col items-center justify-center rounded-lg border border-dashed border-mint-light bg-mint-soft/40 p-4 text-center">
                <ImageOff className="h-5 w-5 text-mint-dark" aria-hidden="true" />
                <p className="mt-1.5 text-xs font-medium text-slate-500">
                  Belum ada foto dokumentasi
                </p>
              </div>
            )}
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <h3 className="wrap-break-word font-display text-xl font-extrabold tracking-tight text-slate-900">
                {alumni.nama}
              </h3>
              <span className="text-xs font-semibold text-mint-dark">
                {alumni.jenjang}
              </span>
            </div>
            <p className="mt-0.5 text-sm font-semibold text-mint-deep">
              {alumni.instansi}
            </p>
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-3 border-y border-mint-light/65 py-2.5 text-xs">
            <div>
              <dt className="font-medium text-slate-500">Periode</dt>
              <dd className="mt-0.5 font-semibold text-slate-800">
                {formatFullDate(alumni.tgl_mulai)} &ndash;{' '}
                {formatFullDate(alumni.tgl_selesai)}
              </dd>
            </div>
            <div className="border-l border-mint-light/65 pl-3">
              <dt className="font-medium text-slate-500">Total Durasi</dt>
              <dd className="mt-0.5 font-bold text-mint-deep">
                {alumni.durasi_label}
              </dd>
            </div>
          </dl>

          <blockquote className="mt-3.5 border-l-3 border-sun pl-3.5 text-sm leading-relaxed text-slate-700">
            <p className="max-h-36 overflow-y-auto wrap-break-word pr-1">
              &ldquo;{alumni.kesan}&rdquo;
            </p>
          </blockquote>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-mint-light/50 pt-3 text-[11px] font-medium text-slate-500">
          <Link
            to={`/riwayat/${alumni.id}`}
            className="inline-flex items-center gap-1 font-semibold text-mint-dark transition-colors hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-mint-dark"
          >
            <span>Detail Penuh</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <span className="font-semibold text-mint-deep tabular-nums">
            Alumni {pageNumber} / {totalAlumniPages}
          </span>
        </div>
      </div>
    </article>
  )
}
