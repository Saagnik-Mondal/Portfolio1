// The state of the opening, shared by the hero, the header and the page.
import { useSyncExternalStore } from 'react'

export type Phase = 'noise' | 'done'
export const T = 1000 // diffusion steps

let state = { phase: 'noise' as Phase, t: T }
const subs = new Set<() => void>()
export const setIntro = (s: Partial<typeof state>) => {
  state = { ...state, ...s }
  subs.forEach((f) => f())
}

export const useIntro = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => state,
  )

let finisher: (() => void) | null = null
export const onSkip = (f: (() => void) | null) => (finisher = f)
/** Finish the opening at once (scroll, key, or the Skip button). */
export const skipIntro = () => finisher?.()

/**
 * The cosine noise schedule (Nichol & Dhariwal, 2021): how much of the signal is left at
 * step t. 1 at t = 0 (all signal), about 0 at t = T (all noise).
 */
const S = 0.008
const f = (t: number) => Math.cos(((t / T + S) / (1 + S)) * (Math.PI / 2)) ** 2
export const alphaBar = (t: number) => f(t) / f(0)
