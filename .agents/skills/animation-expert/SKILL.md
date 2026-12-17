---
name: animation-expert
description: >-
  Implement high-performance, accessible web animations and UI interactions in
  React using Motion (Framer Motion), GSAP, and modern CSS. Use when adding
  micro-interactions, scroll-triggered animations, page transitions, staggered
  reveals, spring physics, or optimizing animation performance and reduced-motion
  accessibility.
---

# Animation Expert

Guidance for designing and implementing purposeful, 60fps+ web animations in React applications using Motion (`motion/react`), GSAP, and native CSS, with strict performance and accessibility discipline.

## Tool Selection Matrix

Choose the lightest tool that cleanly solves the interaction:

| Use Case | Primary Choice | Why |
| :--- | :--- | :--- |
| Hover, focus, active states, simple fades/slides | **CSS Transitions / `@keyframes` / Tailwind** | Zero JS overhead, compositor-driven, instant. |
| React state-driven enter/exit, layout shifts, gestures, springs | **Motion (`motion/react`)** | Declarative React lifecycle (`AnimatePresence`, `layout`, spring physics). |
| Complex timelines, scrubbed scroll choreography, SVG/pinning | **GSAP + `ScrollTrigger` + `@gsap/react`** | Frame-accurate timelines, scrubbing, and automatic cleanup via `useGSAP()`. |
| Route / shared-element page transitions | **React View Transitions or Motion `AnimatePresence`** | Native browser snapshots or controlled React unmount transitions. |

Do not install Motion or GSAP if CSS transitions or Tailwind utilities already solve the requirement cleanly.

## Core Principles

1. **Animate with Purpose**: Motion should explain spatial relationships, confirm user actions, or direct attention—never decorate every card with identical scroll fade-ins.
2. **Compositor-Only Properties**: Animate `transform` (`translate`, `scale`, `rotate`), `opacity`, and sparingly `clip-path` or `filter`. Never animate layout-triggering properties (`width`, `height`, `top`, `left`, `margin`, `padding`, `font-size`).
3. **Snappy Durations & Natural Easing**:
   - Micro-interactions (buttons, toggles, tooltips): `120ms–200ms`
   - Component enter/exit (modals, drawers, dropdowns): `200ms–320ms`
   - Page or hero choreography: `350ms–600ms`
   - Prefer `ease-out` (e.g. `cubic-bezier(0.22, 1, 0.36, 1)`) for entrances, `ease-in` for exits, or damped springs (`stiffness: 350–500`, `damping: 30–38`) for interactive feedback.
4. **Always Respect `prefers-reduced-motion`**:
   - CSS: wrap non-essential motion in `@media (prefers-reduced-motion: no-preference)` or neutralize transforms/durations inside `@media (prefers-reduced-motion: reduce)`.
   - Motion: wrap the app root in `<MotionConfig reducedMotion="user">` and use `useReducedMotion()` for custom JS animations.
   - GSAP: scope animations inside `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)`.
5. **Memory & Cleanup Safety**:
   - In React, always use `useGSAP()` (from `@gsap/react`) or `gsap.context()` inside `useEffect` with `ctx.revert()` on unmount.
   - Disconnect `IntersectionObserver` instances on unmount and use `once: true` for one-shot scroll reveals.
6. **`will-change` Discipline**: Avoid blanket `will-change: transform` on many elements; apply it only immediately before heavy transitions or let Motion/GSAP manage layer promotion.

## Implementation Patterns

For concrete React 19 + Tailwind CSS v4 code examples (Motion springs, `AnimatePresence` route transitions, GSAP `useGSAP` + `ScrollTrigger`, CSS micro-interactions, and reduced-motion wrappers), read [patterns.md](./references/patterns.md).

## Verification Checklist

Before finishing any animation work:
- [ ] Only compositor-friendly properties (`transform`, `opacity`) are animated.
- [ ] `prefers-reduced-motion: reduce` disables spatial movement while preserving state visibility.
- [ ] Animations are interruptible (rapid clicks/hovers do not queue or glitch).
- [ ] No layout shift (CLS = 0) caused by mount/unmount or scroll reveals.
- [ ] Cleanup verified on component unmount (no leaked timelines, RAF loops, or observers).
