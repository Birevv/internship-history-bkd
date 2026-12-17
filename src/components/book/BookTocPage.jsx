import { ArrowRight } from 'lucide-react'
import { KawungTopStrip } from './BookOrnaments'

export function BookPrefacePage({ totalAlumni, totalInstansi, yearRangeLabel }) {
  return (
    <div className="relative flex h-full flex-col justify-between bg-[#FDFCF7] text-slate-800">
      <KawungTopStrip id="kawung-preface" />

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] text-mint-dark uppercase">
            Kata Pengantar
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-mint-deep">
            Setiap Jejak, Punya Cerita.
          </h2>
          <span
            aria-hidden="true"
            className="mt-3 block h-0.5 w-14 rounded-full bg-sun"
          />

          <p className="mt-5 text-sm leading-relaxed text-slate-600">
            Buku digital ini menghimpun dokumentasi, periode pelaksanaan, serta
            kesan dan pesan para siswa dan mahasiswa yang telah melaksanakan
            Praktik Kerja Lapangan (PKL) maupun Magang di lingkungan Badan
            Kepegawaian Daerah Daerah Istimewa Yogyakarta.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Semoga setiap pengalaman, pembelajaran, dan kebersamaan di BKD DIY
            menjadi bekal berharga dalam perjalanan pendidikan dan karier para
            peserta di masa mendatang.
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-mint-light/70 py-4">
            <div>
              <dt className="text-xs font-medium text-slate-500">
                Total Alumni
              </dt>
              <dd className="mt-0.5 font-display text-2xl font-extrabold text-mint-deep tabular-nums">
                {totalAlumni}
              </dd>
            </div>
            <div className="border-l border-mint-light/70 pl-4">
              <dt className="text-xs font-medium text-slate-500">
                Instansi Mitra
              </dt>
              <dd className="mt-0.5 font-display text-2xl font-extrabold text-mint-deep tabular-nums">
                {totalInstansi}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-mint-light/50 pt-3 text-[11px] font-medium text-slate-500">
          <span>BKD DIY &middot; Edisi {yearRangeLabel}</span>
          <span className="font-semibold text-mint-deep">i</span>
        </div>
      </div>
    </div>
  )
}

export function BookTocPage({ items, onJumpToAlumni }) {
  return (
    <div className="relative flex h-full flex-col justify-between bg-[#FDFCF7] text-slate-800">
      <KawungTopStrip id="kawung-toc" />

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] text-mint-dark uppercase">
                Daftar Isi
              </p>
              <h2 className="mt-1 font-display text-xl font-extrabold tracking-tight text-mint-deep sm:text-2xl">
                Indeks Riwayat Alumni
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {items.length} halaman
            </span>
          </div>

          {items.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              Belum ada data riwayat untuk filter yang dipilih.
            </p>
          ) : (
            <ol className="mt-4 max-h-[380px] divide-y divide-mint-light/50 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onJumpToAlumni(idx)}
                    className="group flex w-full cursor-pointer items-center justify-between gap-3 py-2.5 text-left transition-colors hover:bg-mint-soft/50 focus-visible:outline-2 focus-visible:outline-mint-dark"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-slate-900 group-hover:text-mint-deep">
                        {item.nama}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {item.instansi} &middot; {item.divisi}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 text-xs font-bold text-mint-dark tabular-nums">
                      <span>
                        Hal. {idx * 2 + 1}–{idx * 2 + 2}
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-mint-light/50 pt-3 text-[11px] font-medium text-slate-500">
          <span>Klik nama untuk melompat ke halaman</span>
          <span className="font-semibold text-mint-deep">ii</span>
        </div>
      </div>
    </div>
  )
}
