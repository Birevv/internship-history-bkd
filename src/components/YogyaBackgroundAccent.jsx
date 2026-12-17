import { useEffect, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'

/**
 * Latar belakang penuh bernuansa budaya Yogyakarta dengan parallax sangat halus
 * khusus pada layar desktop (>= 1024px) dan otomatis nonaktif saat prefers-reduced-motion aktif.
 */
export default function YogyaBackgroundAccent({ containerRef }) {
  const prefersReducedMotion = useReducedMotion()
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)')
    const syncMatch = () => setIsDesktop(mediaQuery.matches)
    syncMatch()

    mediaQuery.addEventListener('change', syncMatch)
    return () => mediaQuery.removeEventListener('change', syncMatch)
  }, [])

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  })

  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 34])
  const enableParallax = isDesktop && !prefersReducedMotion

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <motion.img
        src="/hero-jogja-bg.jpg"
        alt=""
        width="1600"
        height="900"
        fetchPriority="high"
        decoding="async"
        style={enableParallax ? { y: parallaxY } : undefined}
        className="h-[108%] w-full translate-y-[-4%] object-cover object-center opacity-55 sm:opacity-65 lg:opacity-75"
      />
      {/* Fade halus tepi atas agar menyatu lembut dengan Navbar */}
      <div className="absolute inset-x-0 top-0 h-20 bg-linear-to-b from-white/75 via-surface/35 to-transparent" />
      {/* Fade halus tepi bawah agar melarut alami ke warna surface Galeri */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-surface via-surface/80 to-transparent" />
    </div>
  )
}
