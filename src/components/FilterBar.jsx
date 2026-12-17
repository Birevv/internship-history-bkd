import { Calendar, RotateCcw } from 'lucide-react'
import { DIVISI_OPTIONS, JENJANG_OPTIONS } from '../lib/supabase'

export default function FilterBar({
  divisiOptions = DIVISI_OPTIONS,
  jenjangOptions = JENJANG_OPTIONS,
  selectedDivisi,
  onSelectDivisi,
  selectedJenjang,
  onSelectJenjang,
  selectedTahun,
  onSelectTahun,
  availableYears,
  filteredCount,
  totalCount,
  hasActiveFilters,
  onResetFilters,
}) {
  const divisiFilters = ['Semua', ...divisiOptions]
  const jenjangFilters = ['Semua', ...jenjangOptions]
  return (
    <div className="rounded-2xl border border-mint-light/70 bg-white p-4 sm:p-5">
      {/* Baris 1: Filter Divisi */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold text-slate-500">Divisi Penempatan</span>
        <div
          role="group"
          aria-label="Filter berdasarkan divisi"
          className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1"
        >
          {divisiFilters.map((divisi) => {
            const active = selectedDivisi === divisi
            return (
              <button
                key={divisi}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectDivisi(divisi)}
                className={`min-h-11 shrink-0 cursor-pointer rounded-xl px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark ${
                  active
                    ? 'bg-mint-dark text-white'
                    : 'border border-mint-light/70 bg-surface text-slate-700 hover:bg-mint-soft hover:text-mint-deep'
                }`}
              >
                {divisi}
              </button>
            )
          })}
        </div>
      </div>

      {/* Baris 2: Filter Jenjang, Tahun & Indikator Jumlah Hasil */}
      <div className="mt-4 flex flex-col gap-4 border-t border-mint-light/50 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter berdasarkan jenjang pendidikan"
            className="no-scrollbar flex max-w-full items-center gap-2 overflow-x-auto"
          >
            {jenjangFilters.map((jenjang) => {
              const active = selectedJenjang === jenjang
              return (
                <button
                  key={jenjang}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectJenjang(jenjang)}
                  className={`min-h-11 shrink-0 cursor-pointer rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark ${
                    active
                      ? 'bg-sun text-mint-deep'
                      : 'border border-mint-light/70 bg-white text-slate-700 hover:bg-sun-light hover:text-mint-deep'
                  }`}
                >
                  {jenjang}
                </button>
              )
            })}
          </div>

          <div className="relative flex w-full items-center sm:w-auto">
            <label htmlFor="filter-tahun" className="sr-only">
              Filter berdasarkan tahun
            </label>
            <Calendar
              className="pointer-events-none absolute left-3 h-4 w-4 text-mint-dark"
              aria-hidden="true"
            />
            <select
              id="filter-tahun"
              value={selectedTahun}
              onChange={(e) => onSelectTahun(e.target.value)}
              className="min-h-11 w-full cursor-pointer rounded-xl border border-mint-light/80 bg-white py-2 pr-8 pl-9 text-sm font-medium text-slate-700 transition-colors hover:border-mint-dark focus:border-mint-dark focus:ring-2 focus:ring-mint-light/60 focus:outline-none sm:w-auto"
            >
              <option value="Semua">Semua Tahun</option>
              {availableYears.map((tahun) => (
                <option key={tahun} value={tahun}>
                  Tahun {tahun}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <p className="text-sm text-slate-600" aria-live="polite">
            Menampilkan{' '}
            <span className="font-semibold text-mint-deep">{filteredCount}</span>{' '}
            dari{' '}
            <span className="font-semibold text-slate-800">{totalCount}</span>{' '}
            riwayat
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-mint-light bg-mint-soft/70 px-3 py-1.5 text-xs font-semibold text-mint-deep transition-colors hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
