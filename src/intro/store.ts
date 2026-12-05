// The state of the opening, shared by the intro overlay, the header and the hero.
import { useSyncExternalStore } from 'react'

export type Phase = 'intro' | 'handoff' | 'done'
export type Hud = { t: number; status: string; landmarks: number; yaw: number; progress: number }
export type Rect = { x: number; y: number; w: number; h: number }

type State = { phase: Phase; hud: Hud }
let state: State = {
  phase: 'intro',
  hud: { t: 0, status: 'INITIALISING', landmarks: 0, yaw: 0, progress: 0 },
}
const subs = new Set<() => void>()
export const setIntro = (s: Partial<State>) => {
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

let skipper: (() => void) | null = null
export const onSkip = (f: (() => void) | null) => (skipper = f)
export const skipIntro = () => skipper?.()

let replayer: (() => void) | null = null
export const onReplay = (f: (() => void) | null) => (replayer = f)
export const replayIntro = () => replayer?.()
