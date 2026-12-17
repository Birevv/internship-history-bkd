import { useCallback, useEffect, useMemo, useState } from 'react'
import { X } from 'lucide-react'
import FilterBar from './components/FilterBar'
import Footer from './components/Footer'
import GalleryGrid from './components/GalleryGrid'
import HeroSection from './components/HeroSection'
import Navbar from './components/Navbar'
import { fetchRiwayatPkl, isSupabaseConfigured } from './lib/supabase'

const MISSING_ENV_MESSAGE =
  'Variabel lingkungan Supabase belum dikonfigurasi. Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY tersedia pada file .env.'

function App() {
  const [riwayatList, setRiwayatList] = useState([])
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState(
    isSupabaseConfigured ? '' : MISSING_ENV_MESSAGE,
  )

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDivisi, setSelectedDivisi] = useState('Semua')
  const [selectedJenjang, setSelectedJenjang] = useState('Semua')
  const [selectedTahun, setSelectedTahun] = useState('Semua')

  // State sementara untuk aksi detail & form sebelum Modal lengkap ditambahkan pada Fase 4
  const [phaseNotice, setPhaseNotice] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined

    let cancelled = false

    async function fetchInitialData() {
      try {
        const data = await fetchRiwayatPkl()
        if (!cancelled) {
          setRiwayatList(data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Terjadi kendala saat mengambil data dari Supabase.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchInitialData()

    return () => {
      cancelled = true
    }
  }, [])

  const loadRiwayat = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setError(MISSING_ENV_MESSAGE)
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      const data = await fetchRiwayatPkl()
      setRiwayatList(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kendala saat mengambil data dari Supabase.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  const stats = useMemo(() => {
    const uniqueInstansi = new Set(
      riwayatList
        .map((item) => item.instansi?.trim().toLowerCase())
        .filter(Boolean),
    )
    const uniqueDivisi = new Set(
      riwayatList.map((item) => item.divisi?.trim()).filter(Boolean),
    )

    return {
      totalAlumni: riwayatList.length,
      totalInstansi: uniqueInstansi.size,
      totalDivisi: uniqueDivisi.size,
    }
  }, [riwayatList])

  const availableYears = useMemo(() => {
    const years = Array.from(
      new Set(riwayatList.map((item) => item.tahun).filter(Boolean)),
    )
    return years.sort((a, b) => Number(b) - Number(a))
  }, [riwayatList])

  const filteredRiwayat = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return riwayatList.filter((item) => {
      if (selectedDivisi !== 'Semua' && item.divisi !== selectedDivisi) {
        return false
      }
      if (selectedJenjang !== 'Semua' && item.jenjang !== selectedJenjang) {
        return false
      }
      if (selectedTahun !== 'Semua' && item.tahun !== selectedTahun) {
        return false
      }
      if (!query) return true

      const searchableText = [
        item.nama,
        item.instansi,
        item.divisi,
        item.kesan,
        item.periode_label,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return searchableText.includes(query)
    })
  }, [riwayatList, searchQuery, selectedDivisi, selectedJenjang, selectedTahun])

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      selectedDivisi !== 'Semua' ||
      selectedJenjang !== 'Semua' ||
      selectedTahun !== 'Semua',
  )

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedDivisi('Semua')
    setSelectedJenjang('Semua')
    setSelectedTahun('Semua')
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface text-slate-800">
      <Navbar
        onOpenForm={() =>
          setPhaseNotice(
            'Form Isi Riwayat PKL akan diaktifkan pada Fase 4 (FormModal + Upload Foto Supabase).',
          )
        }
      />

      <main className="flex-1">
        <HeroSection
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          stats={stats}
          loading={loading}
        />

        <section
          id="galeri"
          aria-labelledby="galeri-heading"
          className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
        >
          <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="galeri-heading"
                className="font-display text-2xl font-bold tracking-tight text-mint-deep"
              >
                Galeri Alumni PKL &amp; Magang
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Telusuri dokumentasi dan cerita pengalaman peserta berdasarkan
                divisi, jenjang, atau tahun pelaksanaan.
              </p>
            </div>
          </div>

          {phaseNotice && (
            <div
              role="status"
              className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-sun bg-sun-light px-4 py-3 text-sm text-mint-deep"
            >
              <span>{phaseNotice}</span>
              <button
                type="button"
                onClick={() => setPhaseNotice('')}
                aria-label="Tutup pemberitahuan"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg hover:bg-sun/40 focus-visible:outline-2 focus-visible:outline-mint-dark"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <FilterBar
            selectedDivisi={selectedDivisi}
            onSelectDivisi={setSelectedDivisi}
            selectedJenjang={selectedJenjang}
            onSelectJenjang={setSelectedJenjang}
            selectedTahun={selectedTahun}
            onSelectTahun={setSelectedTahun}
            availableYears={availableYears}
            filteredCount={filteredRiwayat.length}
            totalCount={riwayatList.length}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
          />

          <div className="mt-8">
            <GalleryGrid
              items={filteredRiwayat}
              loading={loading}
              error={error}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={handleResetFilters}
              onRetry={loadRiwayat}
              onSelectAlumni={(item) =>
                setPhaseNotice(
                  `Detail lengkap & Lightbox untuk ${item.nama} (${item.instansi}) akan diaktifkan pada Fase 4.`,
                )
              }
              onOpenForm={() =>
                setPhaseNotice(
                  'Form Isi Riwayat PKL akan diaktifkan pada Fase 4 (FormModal + Upload Foto Supabase).',
                )
              }
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default App
