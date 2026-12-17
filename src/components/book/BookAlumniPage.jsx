import { Link } from 'react-router-dom'
import { ArrowUpRight, ImageOff, Maximize2 } from 'lucide-react'
import { formatFullDate } from '../../utils/dateHelper'
import { KawungTopStrip } from './BookOrnaments'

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
          {/* Header halaman arsip */}
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-mint-dark">
            <span className="truncate">
              Arsip PKL BKD DIY &middot; {alumni.tahun}
            </span>
            <span className="shrink-0 rounded bg-sun px-2 py-0.5 text-[11px] font-bold text-mint-deep">
              {alumni.divisi}
            </span>
          </div>

          {/* Foto dokumentasi 16:10 */}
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
                <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-md bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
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

          {/* Identitas Alumni */}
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

          {/* Metadata periode & durasi editorial */}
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

          {/* Kutipan Kesan & Pesan */}
          <blockquote className="mt-3.5 border-l-3 border-sun pl-3.5 text-sm leading-relaxed text-slate-700">
            <p className="max-h-32 overflow-y-auto wrap-break-word pr-1">
              &ldquo;{alumni.kesan}&rdquo;
            </p>
          </blockquote>
        </div>

        {/* Footer nomor halaman + link detail penuh */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-mint-light/50 pt-3 text-[11px] font-medium text-slate-500">
          <Link
            to={`/riwayat/${alumni.id}`}
            className="inline-flex items-center gap-1 font-semibold text-mint-dark transition-colors hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-mint-dark"
          >
            <span>Detail Penuh</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <span className="font-semibold text-mint-deep tabular-nums">
            Halaman {pageNumber} / {totalAlumniPages}
          </span>
        </div>
      </div>
    </article>
  )
}
