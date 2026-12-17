/**
 * Sistem Animasi Terpusat — Subtle Editorial Motion (BKD DIY)
 * Hanya menggunakan properti GPU-composited (transform, opacity, clip-path)
 * dengan easing natural tanpa bounce berlebihan.
 */

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export const MOTION_DURATION = {
  fast: 0.2,
  page: 0.28,
  base: 0.38,
  reveal: 0.48,
}

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.12,
}

export const pageTransitionVariants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.page,
      ease: EDITORIAL_EASE,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: {
      duration: 0.2,
      ease: 'easeIn',
    },
  },
}

export const heroContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.04,
    },
  },
}

export const heroItemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.reveal,
      ease: EDITORIAL_EASE,
    },
  },
}

export const staggerGridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
    },
  },
}

export const fadeUpItemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.base,
      ease: EDITORIAL_EASE,
    },
  },
}

export const imageRevealVariants = {
  hidden: {
    opacity: 0,
    clipPath: 'inset(3% 0% 3% 0% round 12px)',
    scale: 1.02,
  },
  visible: {
    opacity: 1,
    clipPath: 'inset(0% 0% 0% 0% round 12px)',
    scale: 1,
    transition: {
      duration: 0.55,
      ease: EDITORIAL_EASE,
    },
  },
}
