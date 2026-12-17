# Animation Implementation Patterns (React + Tailwind CSS)

## 1. CSS & Tailwind Micro-Interactions

Prefer native CSS transitions for buttons, links, and focus feedback:

```jsx
<button
  type="button"
  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-transform duration-150 ease-out hover:bg-slate-800 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
>
  Simpan Perubahan
</button>
```

## 2. Motion (`motion/react`) — Reduced Motion & Springs

Wrap the app root once so every Motion component respects OS preferences:

```jsx
import { MotionConfig } from 'motion/react'

export function AppProviders({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
```

### Enter / Exit Modal or Drawer (`AnimatePresence`)

```jsx
import { AnimatePresence, motion } from 'motion/react'

export function Drawer({ open, onClose, children }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed inset-y-0 right-0 w-full max-w-md bg-white p-6 shadow-xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 38 }}
          >
            {children}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
```

### Scroll-Triggered Reveal (One-Shot)

```jsx
import { motion } from 'motion/react'

export function Reveal({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
```

## 3. GSAP + ScrollTrigger with `useGSAP` & `matchMedia`

Always scope selectors to a container ref and guard with `gsap.matchMedia()` for reduced-motion support:

```jsx
import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function TimelineSection() {
  const containerRef = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.timeline-item', {
          opacity: 0,
          y: 24,
          duration: 0.45,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 80%',
            once: true,
          },
        })
      })
    },
    { scope: containerRef },
  )

  return <section ref={containerRef}>{/* .timeline-item elements */}</section>
}
```

## 4. Page Transitions with React Router

Use lightweight opacity/translate transitions keyed by `location.pathname` so route changes stay fast and non-blocking:

```jsx
import { AnimatePresence, motion } from 'motion/react'
import { useLocation, Outlet } from 'react-router-dom'

export function AnimatedLayout() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
      >
        <Outlet />
      </motion.div>
    </AnimatePresence>
  )
}
```
