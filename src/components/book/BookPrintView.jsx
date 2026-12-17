import { formatFullDate } from '../../utils/dateHelper'
import { KawungTopStrip, KeratonCorners } from './BookOrnaments'

/**
 * Tampilan cetak PDF (hidden di layar, aktif hanya saat window.print()):
 * - Halaman 1: Sampul Buku BKD DIY
 * - Halaman 2..N: 1 halaman penuh per alumni (foto + profil + kesan & pesan)
 */
export default function BookPrintView({ items, yearRangeLabel }) {
  return (
    <div className="hidden print:block print:bg-white print:text-slate-900">
      {/* Halaman Sampul Cetak */}
      <section className="relative flex min-h-[255mm] flex-col items-center justify-between border-2 border-mint-deep bg-[#FDFCF7] p-12 text-center break-after-page">
        <KeratonCorners className="text-mint-deep" />

        <p className="text-xs font-bold tracking-[0.24em] text-mint-dark uppercase">
          Arsip Digital Instansi &middot; Daerah Istimewa Yogyakarta
        </p>

        <div className="flex flex-col items-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-mint-deep p-3.5">
            <img
              src="/logo-bkd.png"
              alt="Logo BKD DIY"
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="mt-6 font-display text-4xl font-extrabold text-mint-deep">
            Buku Riwayat PKL &amp; Magang
          </h1>
          <span className="mt-4 h-1 w-24 bg-sun" />
          <p className="mt-4 text-lg font-semibold text-slate-800">
            Badan Kepegawaian Daerah Daerah Istimewa Yogyakarta
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Edisi {yearRangeLabel} &middot; {items.length} Alumni Tercatat
          </p>
        </div>

        <p className="text-xs text-slate-500">
          Jl. Kyai Mojo No.56, Yogyakarta &middot; Dicetak dari Portal Riwayat
          PKL BKD DIY
        </p>
      </section>

      {/* 1 Halaman Penuh per Alumni */}
      {items.map((alumni, index) => (
        <article
          key={alumni.id}
          className="relative flex min-h-[255mm] flex-col justify-between border border-mint-light bg-[#FDFCF7] break-after-page"
        >
          <KawungTopStrip id={`print-kawung-${index}`} />

          <div className="flex flex-1 flex-col justify-between p-10">
            <div>
              <div className="flex items-center justify-between border-b border-mint-light pb-3 text-xs font-semibold text-mint-dark">
                <span>
                  Buku Riwayat PKL &amp; Magang BKD DIY &middot; Angkatan{' '}
                  {alumni.tahun}
                </span>
                <span className="rounded bg-sun px-2.5 py-0.5 font-bold text-mint-deep">
                  {alumni.divisi}
                </span>
              </div>

              {alumni.foto_url && (
                <div className="mt-6 overflow-hidden rounded-xl border border-mint-light">
                  <img
                    src={alumni.foto_url}
                    alt={`Dokumentasi PKL ${alumni.nama}`}
                    className="aspect-16/10 w-full object-cover"
                  />
                </div>
              )}

              <div className="mt-6">
                <p className="text-xs font-semibold text-mint-dark uppercase">
                  Profil Alumni &middot; {alumni.jenjang}
                </p>
                <h2 className="mt-1 font-display text-3xl font-extrabold text-slate-900">
                  {alumni.nama}
                </h2>
                <p className="mt-1 text-base font-semibold text-mint-deep">
                  {alumni.instansi}
                </p>
              </div>

              <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-mint-light py-4 text-xs">
                <div>
                  <dt className="text-slate-500">Tanggal Mulai</dt>
                  <dd className="mt-1 font-bold text-slate-900">
                    {formatFullDate(alumni.tgl_mulai)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Tanggal Selesai</dt>
                  <dd className="mt-1 font-bold text-slate-900">
                    {formatFullDate(alumni.tgl_selesai)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Total Durasi</dt>
                  <dd className="mt-1 font-bold text-mint-deep">
                    {alumni.durasi_label}
                  </dd>
                </div>
              </dl>

              <div className="mt-6">
                <p className="text-xs font-semibold text-mint-dark uppercase">
                  Kesan &amp; Pesan PKL
                </p>
                <blockquote className="mt-3 border-l-4 border-sun pl-5 text-base leading-relaxed text-slate-800">
                  &ldquo;{alumni.kesan}&rdquo;
                </blockquote>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-mint-light pt-3 text-xs text-slate-500">
              <span>Badan Kepegawaian Daerah DIY</span>
              <span className="font-bold text-mint-deep">
                Halaman {index + 1} dari {items.length}
              </span>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
