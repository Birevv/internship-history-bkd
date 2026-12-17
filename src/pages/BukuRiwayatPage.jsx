import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  Loader2,
  Printer,
  RefreshCw,
} from 'lucide-react'
import BookAlumniPage, { BookAlumniSpread } from '../components/book/BookAlumniPage'
import BookBackCover from '../components/book/BookBackCover'
import BookCover from '../components/book/BookCover'
import { KawungTopStrip } from '../components/book/BookOrnaments'
import BookPrintView from '../components/book/BookPrintView'
import { BookPrefacePage, BookTocPage } from '../components/book/BookTocPage'
import LightboxModal from '../components/LightboxModal'
import { DIVISI_OPTIONS } from '../lib/supabase'
import { EDITORIAL_EASE } from '../utils/motion'

const CURRENT_YEAR = String(new Date().getFullYear())
const BOOK_OPEN_EASE = [0.22, 1, 0.36, 1]

export default function BukuRiwayatPage({
  riwayatList,
  divisiOptions = DIVISI_OPTIONS,
  loading,
  error,
  onRetry,
}) {
  const prefersReducedMotion = useReducedMotion()

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  )
  const [selectedDivisi, setSelectedDivisi] = useState('Semua')
  const [selectedTahun, setSelectedTahun] = useState('Semua')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [flipSeq, setFlipSeq] = useState(0)
  const [lightboxAlumni, setLightboxAlumni] = useState(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const availableYears = useMemo(() => {
    const years = Array.from(
      new Set(riwayatList.map((item) => item.tahun).filter(Boolean)),
    )
    return years.sort((a, b) => Number(b) - Number(a))
  }, [riwayatList])

  const filteredItems = useMemo(() => {
    return riwayatList.filter((item) => {
      if (selectedDivisi !== 'Semua' && item.divisi !== selectedDivisi) {
        return false
      }
      if (selectedTahun !== 'Semua' && item.tahun !== selectedTahun) {
        return false
      }
      return true
    })
  }, [riwayatList, selectedDivisi, selectedTahun])

  const yearRangeLabel = useMemo(() => {
    const years = Array.from(
      new Set(filteredItems.map((item) => item.tahun).filter(Boolean)),
    ).sort((a, b) => Number(a) - Number(b))
    if (years.length === 0) return CURRENT_YEAR
    if (years.length === 1) return years[0]
    return `${years[0]} – ${years[years.length - 1]}`
  }, [filteredItems])

  const totalInstansi = useMemo(() => {
    return new Set(
      filteredItems
        .map((item) => item.instansi?.trim().toLowerCase())
        .filter(Boolean),
    ).size
  }, [filteredItems])

  const views = useMemo(() => {
    const list = [
      { id: 'cover', type: 'cover', label: 'Sampul Depan' },
      { id: 'toc', type: 'toc', label: 'Pengantar & Daftar Isi' },
    ]

    filteredItems.forEach((item, idx) => {
      list.push({
        id: `alumni-${item.id}`,
        type: 'alumni',
        alumni: item,
        num: idx + 1,
        label: isDesktop
          ? `Hal. ${idx * 2 + 1}–${idx * 2 + 2} (${item.nama})`
          : `Alumni ${idx + 1} (${item.nama})`,
      })
    })

    list.push({ id: 'back', type: 'back', label: 'Sampul Belakang' })

    return list
  }, [filteredItems, isDesktop])

  const safeIndex = Math.min(currentIndex, Math.max(0, views.length - 1))
  const activeView = views[safeIndex]
  const isFrontCover = activeView.type === 'cover'
  const isBackCover = activeView.type === 'back'
  const isBookOpen = !isFrontCover && !isBackCover

  // Konten dalam yang tetap tampil di bawah sampul saat sampul depan/belakang 3D membuka/menutup
  const innerView = isBookOpen
    ? activeView
    : isBackCover
      ? views[Math.max(1, views.length - 2)]
      : views[1]

  const goToIndex = useCallback(
    (nextIdx) => {
      const bounded = Math.max(0, Math.min(views.length - 1, nextIdx))
      if (bounded === safeIndex) return
      const nextDir = bounded > safeIndex ? 1 : -1
      setDirection(nextDir)
      const currentIsInner = safeIndex > 0 && safeIndex < views.length - 1
      const nextIsInner = bounded > 0 && bounded < views.length - 1
      if (currentIsInner && nextIsInner) {
        setFlipSeq((prev) => prev + 1)
      }
      setCurrentIndex(bounded)
    },
    [safeIndex, views.length],
  )

  const handleNext = useCallback(() => {
    if (safeIndex < views.length - 1) {
      goToIndex(safeIndex + 1)
    }
  }, [goToIndex, safeIndex, views.length])

  const handlePrev = useCallback(() => {
    if (safeIndex > 0) {
      goToIndex(safeIndex - 1)
    }
  }, [goToIndex, safeIndex])

  const handleJumpToAlumni = useCallback(
    (alumniIdx) => {
      goToIndex(2 + alumniIdx)
    },
    [goToIndex],
  )

  // Navigasi keyboard (Panah Kiri/Kanan/Home)
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (lightboxAlumni) return
      const tag = event.target?.tagName
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return

      if (event.key === 'ArrowRight') {
        handleNext()
      } else if (event.key === 'ArrowLeft') {
        handlePrev()
      } else if (event.key === 'Home') {
        goToIndex(0)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [goToIndex, handleNext, handlePrev, lightboxAlumni])

  const handleDragEnd = (_event, info) => {
    if (isDesktop) return
    if (info.offset.x < -55) {
      handleNext()
    } else if (info.offset.x > 55) {
      handlePrev()
    }
  }

  const mobilePageVariants = useMemo(() => {
    if (prefersReducedMotion) {
      return {
        enter: { opacity: 0 },
        center: { opacity: 1, transition: { duration: 0.25 } },
        exit: { opacity: 0, transition: { duration: 0.2 } },
      }
    }

    return {
      enter: (dir) => ({
        opacity: 0,
        x: dir > 0 ? 52 : -52,
        scale: 0.985,
      }),
      center: {
        opacity: 1,
        x: 0,
        scale: 1,
        transition: {
          type: 'spring',
          stiffness: 240,
          damping: 28,
          mass: 0.85,
          opacity: { duration: 0.28, ease: 'easeOut' },
        },
      },
      exit: (dir) => ({
        opacity: 0,
        x: dir > 0 ? -52 : 52,
        scale: 0.985,
        transition: {
          duration: 0.28,
          ease: EDITORIAL_EASE,
        },
      }),
    }
  }, [prefersReducedMotion])

  const renderDesktopInnerSpread = (view) => {
    if (view.type === 'toc') {
      return (
        <div className="relative grid min-h-[600px] grid-cols-2 overflow-hidden rounded-2xl border border-mint-light/90 bg-[#FDFCF7]">
          <div className="border-r border-mint-light/70">
            <BookPrefacePage
              totalAlumni={filteredItems.length}
              totalInstansi={totalInstansi}
              yearRangeLabel={yearRangeLabel}
            />
          </div>
          <BookTocPage
            items={filteredItems}
            onJumpToAlumni={handleJumpToAlumni}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 w-10 -translate-x-1/2 bg-linear-to-r from-black/8 via-transparent to-black/8"
          />
        </div>
      )
    }

    if (view.type === 'alumni') {
      return (
        <BookAlumniSpread
          alumni={view.alumni}
          alumniNumber={view.num}
          totalAlumni={filteredItems.length}
          onOpenLightbox={setLightboxAlumni}
        />
      )
    }

    return null
  }

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 print:hidden">
        {/* Toolbar Buku Digital */}
        <div className="flex flex-col gap-4 rounded-2xl border border-mint-light/70 bg-white p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-deep text-sun">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-extrabold tracking-tight text-mint-deep sm:text-xl">
                Buku Riwayat PKL &amp; Magang
              </h1>
              <p className="text-xs text-slate-600">
                2 halaman per alumni (kiri deskripsi, kanan foto) &middot;
                Gunakan panah atau geser untuk membalik halaman
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="book-filter-divisi" className="sr-only">
              Filter divisi buku
            </label>
            <select
              id="book-filter-divisi"
              value={selectedDivisi}
              onChange={(e) => {
                setSelectedDivisi(e.target.value)
                setCurrentIndex(0)
              }}
              className="min-h-10 min-w-0 flex-1 cursor-pointer rounded-xl border border-mint-light/80 bg-surface px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-mint-dark focus:bg-white focus:outline-none sm:flex-none sm:text-sm"
            >
              <option value="Semua">Semua Divisi</option>
              {divisiOptions.map((divisi) => (
                <option key={divisi} value={divisi}>
                  {divisi}
                </option>
              ))}
            </select>

            <label htmlFor="book-filter-tahun" className="sr-only">
              Filter tahun buku
            </label>
            <select
              id="book-filter-tahun"
              value={selectedTahun}
              onChange={(e) => {
                setSelectedTahun(e.target.value)
                setCurrentIndex(0)
              }}
              className="min-h-10 min-w-0 flex-1 cursor-pointer rounded-xl border border-mint-light/80 bg-surface px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-mint-dark focus:bg-white focus:outline-none sm:flex-none sm:text-sm"
            >
              <option value="Semua">Semua Tahun</option>
              {availableYears.map((tahun) => (
                <option key={tahun} value={tahun}>
                  Tahun {tahun}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => goToIndex(1)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-mint-light bg-white px-3 py-1.5 text-xs font-semibold text-mint-deep transition-colors hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-mint-dark sm:text-sm"
            >
              <List className="h-4 w-4" aria-hidden="true" />
              <span>Daftar Isi</span>
            </button>

            <button
              type="button"
              disabled={loading || filteredItems.length === 0}
              onClick={() => window.print()}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-mint-dark px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-mint-deep disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-mint-dark sm:text-sm"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Cetak / PDF</span>
            </button>
          </div>
        </div>

        {/* Panggung Buku 3D */}
        <div className="mt-6">
          {loading ? (
            <div className="flex min-h-[480px] flex-col items-center justify-center rounded-2xl border border-mint-light/70 bg-white p-10 text-center">
              <Loader2
                className="h-7 w-7 animate-spin text-mint-dark"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-medium text-slate-600">
                Menyiapkan Buku Riwayat PKL BKD DIY...
              </p>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center"
            >
              <AlertCircle
                className="mx-auto h-8 w-8 text-red-600"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-semibold text-slate-900">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-mint-dark px-5 py-2 text-sm font-semibold text-white hover:bg-mint-deep"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Coba Muat Ulang</span>
              </button>
            </div>
          ) : (
            <div>
              {isDesktop ? (
                /* DESKTOP: True Elegant 3D Hinged Book Opening Stage */
                <div
                  className="relative mx-auto py-3"
                  style={{ perspective: '2600px' }}
                >
                  <motion.div
                    initial={false}
                    animate={{
                      x: isFrontCover ? '-25%' : isBackCover ? '25%' : '0%',
                    }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.2 }
                        : { duration: 0.95, ease: BOOK_OPEN_EASE }
                    }
                    style={{ transformStyle: 'preserve-3d' }}
                    className="relative mx-auto min-h-[600px] w-full"
                  >
                    {/* Ketebalan tumpukan kertas di sisi kiri & kanan saat buku terbuka */}
                    <motion.div
                      aria-hidden="true"
                      initial={false}
                      animate={{ opacity: isBookOpen ? 1 : 0 }}
                      transition={{ duration: 0.5 }}
                      className="pointer-events-none absolute -inset-x-1.5 inset-y-2 rounded-2xl border border-mint-light/70 bg-[#EFECE1] shadow-md"
                    />

                    {/* Lapisan Halaman Dalam Buku (tersembunyi rapi di bawah sampul saat tertutup) */}
                    <motion.div
                      initial={false}
                      animate={{
                        opacity: isBookOpen ? 1 : 0,
                      }}
                      transition={{
                        duration: prefersReducedMotion ? 0.15 : 0.45,
                        delay: isBookOpen && !prefersReducedMotion ? 0.18 : 0,
                      }}
                      className={`relative z-10 ${
                        isBookOpen ? 'pointer-events-auto' : 'pointer-events-none'
                      }`}
                    >
                      <AnimatePresence initial={false} mode="popLayout">
                        <motion.div
                          key={innerView.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{
                            duration: prefersReducedMotion ? 0.15 : 0.36,
                            ease: EDITORIAL_EASE,
                          }}
                        >
                          {renderDesktopInnerSpread(innerView)}
                        </motion.div>
                      </AnimatePresence>

                      {/* Lembar Kertas 3D yang membalik di poros tengah saat pindah halaman */}
                      {!prefersReducedMotion && flipSeq > 0 && isBookOpen && (
                        <motion.div
                          key={`leaf-${flipSeq}`}
                          aria-hidden="true"
                          initial={{
                            rotateY: direction > 0 ? 0 : -180,
                            opacity: 0.96,
                          }}
                          animate={{
                            rotateY: direction > 0 ? -180 : 0,
                            opacity: [0.96, 0.92, 0],
                          }}
                          transition={{
                            duration: 0.72,
                            ease: BOOK_OPEN_EASE,
                            opacity: {
                              times: [0, 0.78, 1],
                              duration: 0.72,
                            },
                          }}
                          style={{
                            transformOrigin: 'left center',
                            transformStyle: 'preserve-3d',
                          }}
                          className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-1/2 rounded-r-2xl border border-mint-light/80 bg-linear-to-r from-[#EDE9DC] via-[#FDFCF7] to-[#F7F4E8] shadow-2xl"
                        >
                          <div className="h-full w-full bg-linear-to-l from-black/6 via-transparent to-black/10" />
                        </motion.div>
                      )}
                    </motion.div>

                    {/* SAMPUL DEPAN 3D (Hardcover berengsel di tengah, membuka 0° → -180°) */}
                    <motion.div
                      initial={false}
                      animate={{
                        rotateY: isFrontCover ? 0 : -180,
                        opacity: isFrontCover ? 1 : 0,
                      }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.25 }
                          : {
                              rotateY: { duration: 0.95, ease: BOOK_OPEN_EASE },
                              opacity: {
                                duration: 0.28,
                                delay: isFrontCover ? 0 : 0.62,
                                ease: 'easeOut',
                              },
                            }
                      }
                      style={{
                        transformOrigin: 'left center',
                        transformStyle: 'preserve-3d',
                      }}
                      className={`absolute inset-y-0 left-1/2 z-30 w-1/2 ${
                        isFrontCover ? 'pointer-events-auto' : 'pointer-events-none'
                      }`}
                    >
                      {/* Sisi Depan Sampul */}
                      <div
                        style={{ backfaceVisibility: 'hidden' }}
                        className="h-full w-full"
                      >
                        <BookCover
                          onOpenBook={() => goToIndex(1)}
                          className="h-full w-full rounded-l-md rounded-r-2xl"
                        />
                      </div>

                      {/* Sisi Dalam Sampul (terlihat saat sampul berayun melewati 90°) */}
                      <div
                        aria-hidden="true"
                        style={{
                          backfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                        }}
                        className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-l-2xl rounded-r-md border border-mint-light/80 bg-[#F4F2E8] shadow-inner"
                      >
                        <KawungTopStrip id="kawung-inside-cover" />
                        <div className="my-auto text-center opacity-35">
                          <img
                            src="/logo-bkd.png"
                            alt=""
                            className="mx-auto h-14 w-14 object-contain"
                          />
                          <p className="mt-2 font-display text-xs font-bold tracking-[0.2em] text-mint-deep uppercase">
                            Arsip Resmi BKD DIY
                          </p>
                        </div>
                        <div className="h-4" />
                      </div>
                    </motion.div>

                    {/* SAMPUL BELAKANG 3D (Menutup buku langsung dari sisi kanan ke tengah, 180° → 0°) */}
                    <motion.div
                      initial={false}
                      animate={{
                        rotateY: isBackCover ? 0 : 180,
                        opacity: isBackCover ? 1 : 0,
                      }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.25 }
                          : {
                              rotateY: { duration: 0.95, ease: BOOK_OPEN_EASE },
                              opacity: {
                                duration: 0.28,
                                delay: isBackCover ? 0 : 0.62,
                                ease: 'easeOut',
                              },
                            }
                      }
                      style={{
                        transformOrigin: 'right center',
                        transformStyle: 'preserve-3d',
                      }}
                      className={`absolute inset-y-0 left-0 z-30 w-1/2 ${
                        isBackCover ? 'pointer-events-auto' : 'pointer-events-none'
                      }`}
                    >
                      {/* Sisi Luar Sampul Belakang (Penutup Arsip) */}
                      <div
                        style={{ backfaceVisibility: 'hidden' }}
                        className="h-full w-full"
                      >
                        <BookBackCover
                          onBackToCover={() => goToIndex(0)}
                          className="h-full w-full rounded-l-2xl rounded-r-md"
                        />
                      </div>

                      {/* Sisi Dalam Sampul Belakang (terlihat saat menutup melewati 90°) */}
                      <div
                        aria-hidden="true"
                        style={{
                          backfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                        }}
                        className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-l-md rounded-r-2xl border border-mint-light/80 bg-[#F4F2E8] shadow-inner"
                      >
                        <KawungTopStrip id="kawung-inside-back" />
                        <div className="my-auto text-center opacity-35">
                          <img
                            src="/logo-bkd.png"
                            alt=""
                            className="mx-auto h-14 w-14 object-contain"
                          />
                          <p className="mt-2 font-display text-xs font-bold tracking-[0.2em] text-mint-deep uppercase">
                            Penutup Arsip BKD DIY
                          </p>
                        </div>
                        <div className="h-4" />
                      </div>
                    </motion.div>
                  </motion.div>
                </div>
              ) : (
                /* MOBILE: Single-page smooth swipe & hinged cover */
                <div
                  className="relative overflow-hidden py-1"
                  style={{ perspective: '1600px' }}
                >
                  <AnimatePresence
                    initial={false}
                    mode="popLayout"
                    custom={direction}
                  >
                    <motion.div
                      key={`m-${activeView.id}`}
                      custom={direction}
                      variants={mobilePageVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.22}
                      onDragEnd={handleDragEnd}
                      className="mx-auto w-full"
                    >
                      {activeView.type === 'cover' && (
                        <BookCover onOpenBook={() => goToIndex(1)} />
                      )}

                      {activeView.type === 'toc' && (
                        <div className="overflow-hidden rounded-2xl border border-mint-light/90 bg-[#FDFCF7] shadow-md">
                          <BookTocPage
                            items={filteredItems}
                            onJumpToAlumni={handleJumpToAlumni}
                          />
                        </div>
                      )}

                      {activeView.type === 'alumni' && (
                        <div className="overflow-hidden rounded-2xl border border-mint-light/90 bg-[#FDFCF7] shadow-md">
                          <BookAlumniPage
                            alumni={activeView.alumni}
                            pageNumber={activeView.num}
                            totalAlumniPages={filteredItems.length}
                            onOpenLightbox={setLightboxAlumni}
                          />
                        </div>
                      )}

                      {activeView.type === 'back' && (
                        <div className="mx-auto max-w-lg overflow-hidden rounded-2xl shadow-xl">
                          <BookBackCover onBackToCover={() => goToIndex(0)} />
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}

              {/* Kontrol Navigasi Halaman Bawah */}
              <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-mint-light/70 bg-white px-4 py-3 sm:flex-row">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={handlePrev}
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-mint-light bg-white px-4 py-2 text-sm font-semibold text-mint-deep transition-colors hover:bg-mint-soft disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{safeIndex === 1 ? 'Tutup Buku' : 'Sebelumnya'}</span>
                </button>

                <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-slate-600 sm:text-sm">
                  <label htmlFor="book-jump-page" className="sr-only">
                    Pilih halaman buku
                  </label>
                  <select
                    id="book-jump-page"
                    value={safeIndex}
                    onChange={(e) => goToIndex(Number(e.target.value))}
                    className="min-h-10 max-w-60 cursor-pointer truncate rounded-lg border border-mint-light/80 bg-surface px-3 py-1.5 text-xs font-semibold text-mint-deep focus:border-mint-dark focus:outline-none sm:text-sm"
                  >
                    {views.map((view, idx) => (
                      <option key={view.id} value={idx}>
                        {view.label}
                      </option>
                    ))}
                  </select>
                  <span className="tabular-nums text-slate-500">
                    ({safeIndex + 1} / {views.length})
                  </span>
                </div>

                <button
                  type="button"
                  disabled={safeIndex >= views.length - 1}
                  onClick={handleNext}
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-sun px-4 py-2 text-sm font-bold text-mint-deep transition-colors hover:bg-sun-hover disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                >
                  <span>{safeIndex === 0 ? 'Buka Buku' : 'Berikutnya'}</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 text-center">
                <Link
                  to="/#galeri"
                  className="text-xs font-semibold text-mint-dark hover:text-mint-deep hover:underline"
                >
                  Lihat dalam mode Galeri Grid
                </Link>
              </div>
            </div>
          )}
        </div>

        <AnimatePresence>
          {lightboxAlumni && (
            <LightboxModal
              photoUrl={lightboxAlumni.foto_url}
              nama={lightboxAlumni.nama}
              instansi={lightboxAlumni.instansi}
              onClose={() => setLightboxAlumni(null)}
            />
          )}
        </AnimatePresence>
      </section>

      {/* Tampilan Khusus Cetak / Simpan PDF */}
      <BookPrintView items={filteredItems} yearRangeLabel={yearRangeLabel} />
    </>
  )
}
