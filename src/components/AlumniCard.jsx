import { Link } from 'react-router-dom'
import { ArrowRight, Building2, Calendar, Clock } from 'lucide-react'
import { FALLBACK_PHOTO_URL } from '../lib/supabase'

export default function AlumniCard({ item }) {
  const photoSrc = item.foto_url || FALLBACK_PHOTO_URL
  const detailPath = `/riwayat/${item.id}`

  const handleImageError = (event) => {
    if (event.currentTarget.src !== FALLBACK_PHOTO_URL) {
      event.currentTarget.src = FALLBACK_PHOTO_URL
    }
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-mint-light/70 bg-white transition-all duration-250 ease-out hover:-translate-y-1 hover:border-mint-medium hover:shadow-md">
      <Link
        to={detailPath}
        aria-label={`Lihat detail riwayat PKL ${item.nama}`}
        className="relative block aspect-video w-full overflow-hidden bg-mint-soft text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-mint-dark"
      >
        <img
          src={photoSrc}
          alt={`Foto bersama penarikan PKL ${item.nama} dari ${item.instansi}`}
          loading="lazy"
          decoding="async"
          onError={handleImageError}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-900/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        <span className="absolute top-3 left-3 max-w-[70%] truncate rounded-lg bg-sun px-2.5 py-1 text-xs font-semibold text-mint-deep shadow-xs">
          {item.divisi}
        </span>

        <span className="absolute top-3 right-3 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-bold text-mint-deep shadow-xs">
          {item.tahun}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div>
          <h3 className="font-display text-lg font-bold tracking-tight text-slate-900">
            <Link
              to={detailPath}
              className="rounded transition-colors hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
            >
              {item.nama}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-mint-dark">
            <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.instansi}</span>
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-mint-dark" aria-hidden="true" />
            <span>{item.periode_label}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-mint-dark" aria-hidden="true" />
            <span>{item.durasi_label}</span>
          </span>
        </div>

        <p className="mt-3.5 mb-5 line-clamp-2 text-sm leading-relaxed text-slate-600">
          &ldquo;{item.kesan}&rdquo;
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-mint-light/50 pt-4">
          <span
            className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ${
              item.jenjang === 'Mahasiswa'
                ? 'bg-mint-soft text-mint-deep'
                : 'bg-sun-light text-mint-deep'
            }`}
          >
            {item.jenjang}
          </span>

          <Link
            to={detailPath}
            className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-mint-dark transition-colors hover:bg-mint-soft hover:text-mint-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
          >
            <span>Lihat Detail</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}
