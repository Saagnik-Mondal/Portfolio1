// The fixed 3D canvas behind the page, and the shared state of the opening.
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { motionOK } from '../lib/scroll'
import type { Stage as StageApi, StageEvent } from './scene'

export type Phase = 'loading' | 'opening' | 'lit' | 'done'
type State = { phase: Phase; moves: number; gl: boolean; act: 'knight' | 'line' }

let state: State = { phase: 'loading', moves: 0, gl: true, act: 'knight' }
const subs = new Set<() => void>()
const set = (s: Partial<State>) => {
  state = { ...state, ...s }
  subs.forEach((f) => f())
}
let api: StageApi | null = null

export const useOpening = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => state,
  )

/** Play the rest of the opening fast (scroll, click, key or the Skip button). */
export const skipOpening = () => api?.skip()

export default function Stage() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let dead = false
    const onEvent = (e: StageEvent) => {
      if (e.type === 'ready') set({ phase: state.phase === 'loading' ? 'opening' : state.phase })
      if (e.type === 'line') set({ act: 'line' })
      if (e.type === 'move') set({ moves: e.i + 1 })
      if (e.type === 'lit') set({ phase: 'lit' })
      if (e.type === 'done') {
        set({ phase: 'done' })
        api?.setShots([...document.querySelectorAll<HTMLElement>('[data-shot]')])
      }
    }
    // three.js loads after the page, so the text is never blocked by it
    import('./scene')
      .then(({ createStage }) => {
        if (dead || !ref.current) return
        try {
          api = createStage(ref.current, { reduced: !motionOK, onEvent })
          api.setShots([...document.querySelectorAll<HTMLElement>('[data-shot]')])
        } catch {
          set({ phase: 'done', gl: false, act: 'line' })
        }
      })
      .catch(() => set({ phase: 'done', gl: false, act: 'line' }))
    return () => {
      dead = true
      api?.dispose()
      api = null
    }
  }, [])

  // any intent to move on skips the rest of the opening
  useEffect(() => {
    const skip = () => skipOpening()
    const opts = { passive: true } as AddEventListenerOptions
    addEventListener('wheel', skip, opts)
    addEventListener('touchmove', skip, opts)
    addEventListener('keydown', skip)
    return () => {
      removeEventListener('wheel', skip)
      removeEventListener('touchmove', skip)
      removeEventListener('keydown', skip)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 block h-[100lvh] w-full"
      style={{ visibility: useOpening().gl ? 'visible' : 'hidden' }}
    />
  )
}
