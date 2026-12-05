// Smooth scrolling and a few shared page facts.
import Lenis from 'lenis'

export const motionOK = typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const isNarrow = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches

let lenis: Lenis | null = null

export function startScroll() {
  if (!motionOK || lenis) return () => {}
  const l = new Lenis({ duration: 1.1, anchors: { offset: -24 } })
  lenis = l
  if (document.documentElement.style.overflow === 'hidden') l.stop()
  let id = 0
  const raf = (t: number) => {
    l.raf(t)
    id = requestAnimationFrame(raf)
  }
  id = requestAnimationFrame(raf)
  return () => {
    cancelAnimationFrame(id)
    l.destroy()
    lenis = null
  }
}

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: -24 })
  else el.scrollIntoView({ behavior: motionOK ? 'smooth' : 'auto', block: 'start' })
}

/** Hold the page still (while the opening plays). */
export function holdScroll(on: boolean) {
  document.documentElement.style.overflow = on ? 'hidden' : ''
  if (on) lenis?.stop()
  else lenis?.start()
}
