import { useEffect, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { EDITORIAL_EASE } from '../utils/motion'

const ORNAMENTS = [
  { id: 'gunungan', label: 'Gunungan Wayang' },
  { id: 'kawung', label: 'Batik Kawung' },
  { id: 'tugu', label: 'Tugu Yogyakarta' },
  { id: 'keraton', label: 'Ukiran Keraton' },
]

function GununganSvg() {
  return (
    <svg
      viewBox="0 0 320 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full"
    >
      <path
        d="M160 18C142 54 118 82 94 124C64 176 34 234 30 308C28 340 40 364 62 378H258C280 364 292 340 290 308C286 234 256 176 226 124C202 82 178 54 160 18Z"
        fill="currentColor"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M160 40C144 72 123 98 102 135C76 181 51 232 48 298C46 324 55 344 72 358H248C265 344 274 324 272 298C269 232 244 181 218 135C197 98 176 72 160 40Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />
      <path
        d="M160 356V102"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M160 272C130 264 106 246 88 220M160 272C190 264 214 246 232 220"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M160 218C134 210 115 192 102 168M160 218C186 210 205 192 218 168"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M160 166C142 158 130 144 122 126M160 166C178 158 190 144 198 126"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M112 356V302L134 282H186L208 302V356"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M138 356V312C138 300 148 292 160 292C172 292 182 300 182 312V356"
        fill="#FFD54F"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="160" cy="86" r="6" fill="#FFD54F" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="88" cy="220" r="3.5" fill="#FFD54F" />
      <circle cx="232" cy="220" r="3.5" fill="#FFD54F" />
      <circle cx="102" cy="168" r="3" fill="currentColor" />
      <circle cx="218" cy="168" r="3" fill="currentColor" />
    </svg>
  )
}

function KawungSvg({ shouldRotate }) {
  return (
    <motion.svg
      viewBox="0 0 360 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      animate={shouldRotate ? { rotate: 360 } : undefined}
      transition={
        shouldRotate ? { duration: 48, repeat: Infinity, ease: 'linear' } : undefined
      }
      className="h-full w-full"
    >
      <circle
        cx="180"
        cy="180"
        r="164"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray="6 6"
      />
      <circle cx="180" cy="180" r="142" stroke="currentColor" strokeWidth="1.4" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 180 180)`}>
          <ellipse
            cx="180"
            cy="92"
            rx="34"
            ry="66"
            fill={angle % 90 === 0 ? 'currentColor' : '#FFD54F'}
            fillOpacity={angle % 90 === 0 ? '0.07' : '0.1'}
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle cx="180" cy="64" r="4" fill="#FFD54F" />
          <circle cx="180" cy="116" r="3" fill="currentColor" />
        </g>
      ))}
      <circle
        cx="180"
        cy="180"
        r="24"
        fill="#FFD54F"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="180" cy="180" r="8" fill="currentColor" />
    </motion.svg>
  )
}

function TuguSvg() {
  return (
    <svg
      viewBox="0 0 280 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full"
    >
      <circle
        cx="140"
        cy="195"
        r="128"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="5 7"
      />
      <path
        d="M140 20L148 70H132L140 20Z"
        fill="#FFD54F"
        fillOpacity="0.65"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <ellipse cx="140" cy="76" rx="14" ry="5.5" fill="currentColor" fillOpacity="0.8" />
      <path
        d="M118 84H162L155 100H125L118 84Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect x="114" y="100" width="52" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <rect
        x="118"
        y="109"
        width="44"
        height="156"
        fill="currentColor"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <line x1="132" y1="109" x2="132" y2="265" stroke="currentColor" strokeWidth="1.1" />
      <line x1="148" y1="109" x2="148" y2="265" stroke="currentColor" strokeWidth="1.1" />
      <rect
        x="113"
        y="156"
        width="54"
        height="8"
        rx="1"
        fill="#FFD54F"
        fillOpacity="0.45"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <rect
        x="113"
        y="222"
        width="54"
        height="8"
        rx="1"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M102 265H178L186 284H94L102 265Z"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="84"
        y="284"
        width="112"
        height="38"
        fill="currentColor"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect
        x="112"
        y="294"
        width="56"
        height="18"
        rx="2"
        fill="#FFD54F"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <rect x="64" y="322" width="152" height="18" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <rect x="42" y="340" width="196" height="20" rx="2" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

function KeratonSvg({ shouldRotate }) {
  return (
    <motion.svg
      viewBox="0 0 360 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      animate={shouldRotate ? { rotate: -360 } : undefined}
      transition={
        shouldRotate ? { duration: 56, repeat: Infinity, ease: 'linear' } : undefined
      }
      className="h-full w-full"
    >
      <circle cx="180" cy="180" r="158" stroke="currentColor" strokeWidth="1.2" />
      <circle
        cx="180"
        cy="180"
        r="128"
        stroke="#FFD54F"
        strokeWidth="1.4"
        strokeDasharray="4 5"
      />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 180 180)`}>
          <path
            d="M180 28C188 68 198 100 180 144C162 100 172 68 180 28Z"
            fill={angle % 60 === 0 ? '#FFD54F' : 'currentColor'}
            fillOpacity={angle % 60 === 0 ? '0.2' : '0.07'}
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle cx="180" cy="54" r="2.5" fill="currentColor" />
        </g>
      ))}
      <circle
        cx="180"
        cy="180"
        r="46"
        fill="currentColor"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle
        cx="180"
        cy="180"
        r="26"
        fill="#FFD54F"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="180" cy="180" r="9" fill="currentColor" />
    </motion.svg>
  )
}

export default function WelcomeIntro({ onComplete }) {
  const prefersReducedMotion = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const smoothX = useSpring(rawX, { stiffness: 90, damping: 24 })
  const smoothY = useSpring(rawY, { stiffness: 90, damping: 24 })

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onComplete()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onComplete])

  useEffect(() => {
    if (prefersReducedMotion) return undefined
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % ORNAMENTS.length)
    }, 2800)
    return () => window.clearInterval(timer)
  }, [prefersReducedMotion])

  const handleMouseMove = (event) => {
    if (prefersReducedMotion || window.innerWidth < 1024) return
    const centerX = window.innerWidth / 2
    const centerY = window.innerHeight / 2
    rawX.set(((event.clientX - centerX) / centerX) * -14)
    rawY.set(((event.clientY - centerY) / centerY) * -10)
  }

  const activeOrnament = ORNAMENTS[activeIndex]
  const delay = (seconds) => (prefersReducedMotion ? 0 : seconds)
  const duration = (seconds) => (prefersReducedMotion ? 0.01 : seconds)

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-intro-title"
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: duration(0.5), ease: EDITORIAL_EASE },
      }}
      transition={{ duration: duration(0.45), ease: EDITORIAL_EASE }}
      className="fixed inset-0 z-70 flex min-h-dvh flex-col justify-between overflow-x-hidden overflow-y-auto bg-linear-to-br from-[#FBFDFB] via-mint-soft to-[#E2F0E8] px-5 py-6 text-slate-800 sm:px-10 sm:py-8"
    >
      {/* Layer 1: Latar penuh ilustrasi Wayang Kulit, Gunungan, Tugu Jogja & Batik Mega Mendung */}
      <motion.div
        aria-hidden="true"
        initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.03 }}
        transition={{ duration: duration(1.1), ease: EDITORIAL_EASE }}
        className="pointer-events-none fixed inset-0 overflow-hidden select-none"
      >
        <img
          src="/hero-jogja-bg.jpg"
          alt=""
          width="1600"
          height="900"
          decoding="async"
          className="h-full w-full object-cover object-center opacity-55 sm:opacity-70 lg:opacity-80"
        />
        {/* Halo lembut di tengah agar logo, judul & tombol CTA tetap tajam */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, rgba(251, 253, 251, 0.88) 0%, rgba(235, 245, 240, 0.56) 44%, rgba(226, 240, 232, 0.16) 100%)',
          }}
        />
      </motion.div>

      {/* Layer 2: Bingkai garis ganda & aksen sudut ala arsip Keraton Yogyakarta */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-3 rounded-2xl border border-mint-dark/25 sm:inset-6"
      >
        <div className="absolute inset-1.5 rounded-xl border border-mint-light/55" />
        {/* 4 ornamen sudut emas-hijau */}
        {[
          'top-2 left-2',
          'top-2 right-2 rotate-90',
          'bottom-2 right-2 rotate-180',
          'bottom-2 left-2 -rotate-90',
        ].map((pos) => (
          <svg
            key={pos}
            viewBox="0 0 28 28"
            fill="none"
            className={`absolute h-5 w-5 text-mint-deep/55 sm:h-7 sm:w-7 ${pos}`}
          >
            <path d="M2 18V2H18" stroke="currentColor" strokeWidth="1.6" />
            <path d="M6 13V6H13" stroke="#FFD54F" strokeWidth="1.4" />
            <circle cx="6" cy="6" r="1.8" fill="#FFD54F" />
          </svg>
        ))}
      </div>

      {/* Layer 3: Ornamen centerpiece bergantian dengan parallax halus desktop */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { x: smoothX, y: smoothY }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: duration(0.4), ease: EDITORIAL_EASE }}
        className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden text-mint-deep"
      >
        <div className="h-64 w-64 opacity-[0.14] sm:h-120 sm:w-120 sm:opacity-[0.18] lg:h-145 lg:w-145">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeOrnament.id}
              initial={{ opacity: 0, scale: 0.93 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: duration(0.85), ease: EDITORIAL_EASE }}
              className="h-full w-full"
            >
              {activeOrnament.id === 'gunungan' && <GununganSvg />}
              {activeOrnament.id === 'kawung' && (
                <KawungSvg shouldRotate={!prefersReducedMotion} />
              )}
              {activeOrnament.id === 'tugu' && <TuguSvg />}
              {activeOrnament.id === 'keraton' && (
                <KeratonSvg shouldRotate={!prefersReducedMotion} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Baris Atas: Indikator Ornamen & Tombol Lewati (langsung tersedia) */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
        <div className="hidden items-center gap-2 text-xs font-medium text-mint-dark sm:flex">
          <span className="h-px w-6 bg-mint-dark/50" aria-hidden="true" />
          <span>{activeOrnament.label}</span>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="ml-auto inline-flex min-h-10 cursor-pointer items-center rounded-lg px-3 py-1.5 text-xs font-semibold text-mint-deep transition-colors hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark sm:text-sm"
        >
          Lewati Intro
        </button>
      </div>

      {/* Konten Utama Tengah */}
      <motion.div
        exit={{ opacity: 0, y: -14 }}
        transition={{ duration: duration(0.35), ease: EDITORIAL_EASE }}
        className="relative z-10 mx-auto my-auto flex max-w-2xl flex-col items-center py-6 text-center"
      >
        {/* 2. Logo Resmi BKD DIY dengan latar hijau aksen institusi */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: duration(0.6), delay: delay(0.25), ease: EDITORIAL_EASE }}
          className="flex h-20 w-20 items-center justify-center rounded-2xl border border-sun/40 bg-linear-to-br from-mint-dark to-mint-deep p-3 shadow-md ring-4 ring-mint-light/45 sm:h-24 sm:w-24 sm:p-3.5"
        >
          <img
            src="/logo-bkd.png"
            alt="Logo BKD DIY"
            width="72"
            height="72"
            className="h-full w-full object-contain"
          />
        </motion.div>

        {/* 5. Label Instansi */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration(0.55), delay: delay(0.75), ease: EDITORIAL_EASE }}
          className="mt-5 text-[11px] font-bold tracking-[0.22em] text-mint-dark uppercase sm:text-xs"
        >
          BADAN KEPEGAWAIAN DAERAH DIY
        </motion.p>

        {/* Headline Utama */}
        <motion.h1
          id="welcome-intro-title"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration(0.7), delay: delay(1.05), ease: EDITORIAL_EASE }}
          className="mt-3 font-display text-3xl leading-[1.12] font-extrabold tracking-tight text-mint-deep sm:text-5xl lg:text-[3.5rem]"
        >
          Setiap Jejak, Punya Cerita.
        </motion.h1>

        {/* Garis aksen emas tipis */}
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: duration(0.55), delay: delay(1.35), ease: EDITORIAL_EASE }}
          className="mt-4 h-1 w-16 rounded-full bg-sun"
        />

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration(0.55), delay: delay(1.45), ease: EDITORIAL_EASE }}
          className="mt-4 font-display text-base font-bold text-slate-800 sm:text-lg"
        >
          Riwayat PKL &amp; Magang BKD DIY
        </motion.p>

        {/* 6. Deskripsi */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration(0.6), delay: delay(1.75), ease: EDITORIAL_EASE }}
          className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base"
        >
          Merekam perjalanan, pengalaman, dan kenangan para peserta praktik
          kerja lapangan di lingkungan Badan Kepegawaian Daerah Daerah Istimewa
          Yogyakarta.
        </motion.p>

        {/* 7. Tombol CTA */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration(0.6), delay: delay(2.1), ease: EDITORIAL_EASE }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            onClick={onComplete}
            className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-sun px-7 py-3 text-sm font-bold text-mint-deep shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-sun-hover active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark sm:text-base"
          >
            <span>Jelajahi Sekarang</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </motion.div>
      </motion.div>

      {/* Baris Bawah: Indikator Pilihan Ornamen */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-center gap-2">
        {ORNAMENTS.map((ornament, index) => {
          const active = index === activeIndex
          return (
            <button
              key={ornament.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Tampilkan ornamen ${ornament.label}`}
              aria-pressed={active}
              className={`h-2 cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint-dark ${
                active
                  ? 'w-7 bg-mint-deep'
                  : 'w-2 bg-mint-dark/30 hover:bg-mint-dark/60'
              }`}
            />
          )
        })}
      </div>
    </motion.div>
  )
}
