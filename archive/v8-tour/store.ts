// The state of the tour on the hero board, shared by the hero, the header and the page.
import { useSyncExternalStore } from 'react'
import { motionOK } from '../lib/scroll'
import { G1, solveTour, timeTour } from './tour'

export type Phase = 'intro' | 'done'
export type TourState = {
  phase: Phase
  from: number
  path: number[]
  /** how far the knight has gone, 0..63 (fractional while it jumps) */
  p: number
  ms: number
  runs: number
}

let state: TourState = { phase: 'intro', from: G1, path: solveTour(G1), p: 0, ms: 0, runs: 0 }
const subs = new Set<() => void>()
const set = (s: Partial<TourState>) => {
  state = { ...state, ...s }
  subs.forEach((f) => f())
}

export const useTour = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => state,
  )

let raf = 0
let finish: (() => void) | null = null

/** Solve a tour from `from` on this device, then draw it jump by jump over `dur` ms. */
export function play(from: number, dur: number, delay = 0) {
  cancelAnimationFrame(raf)
  const path = solveTour(from)
  const { ms, runs } = timeTour(from)
  set({ from, path, ms, runs, p: 0 })
  const end = () => {
    cancelAnimationFrame(raf)
    finish = null
    set({ p: 63 })
    if (state.phase === 'intro') setTimeout(() => set({ phase: 'done' }), motionOK ? 450 : 0)
  }
  if (!motionOK || dur <= 0) return end()
  finish = end
  const t0 = performance.now() + delay
  const tick = (now: number) => {
    const t = Math.max(0, now - t0) / dur
    if (t >= 1) return end()
    // a steady rhythm, slightly slower at the start and the finish
    const e = t < 0.5 ? 2 * t * t * (1.5 - t) : 1 - 2 * (1 - t) * (1 - t) * (0.5 + t)
    set({ p: Math.min(63, e * 63) })
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
}

/** Finish the tour at once (scroll, key, or the Skip button). */
export const skipTour = () => finish?.()
