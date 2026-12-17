import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import FilterBar from '../components/FilterBar'
import GalleryGrid from '../components/GalleryGrid'
import HeroSection from '../components/HeroSection'
import { fadeUpItemVariants, VIEWPORT_ONCE } from '../utils/motion'

export default function HomePage({
  riwayatList,
  divisiOptions,
  jenjangOptions,
  loading,
  error,
  onRetry,
}) {
  const location = useLocation()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDivisi, setSelectedDivisi] = useState('Semua')
  const [selectedJenjang, setSelectedJenjang] = useState('Semua')
  const [selectedTahun, setSelectedTahun] = useState('Semua')

  useEffect(() => {
    if (!location.hash) return
    const targetId = location.hash.replace('#', '')
    const targetEl = document.getElementById(targetId)
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth' })
    }
  }, [location.hash])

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
    <>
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
        <motion.div
          variants={fadeUpItemVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between"
        >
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
        </motion.div>

        <FilterBar
          divisiOptions={divisiOptions}
          jenjangOptions={jenjangOptions}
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
            onRetry={onRetry}
          />
        </div>
      </section>
    </>
  )
}
