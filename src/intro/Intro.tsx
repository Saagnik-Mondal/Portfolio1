// The opening overlay: the hologram canvas, the scanner HUD and the cinema bars. At the end
// the signature's particles re-form as the name in the hero, and the real heading takes over.
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { holdScroll, motionOK } from '../lib/scroll'
import type { Hologram } from './hologram'
import { EDGES, LANDMARKS, TRIS } from './counts'
import { sampleName } from './name'
import { onReplay, onSkip, setIntro, skipIntro, useIntro } from './store'

const AMBER = '#FF8A3D'
const IN_OUT = [0.65, 0, 0.35, 1] as const

const tc = (t: number) => {
  const f = Math.floor(t * 24)
  const two = (n: number) => String(n).padStart(2, '0')
  return `00:00:${two(Math.floor(f / 24))}:${two(f % 24)}`
}

function Corners() {
  const c = 'absolute h-7 w-7 border-[#FF8A3D]/70 sm:h-10 sm:w-10'
  return (
    <motion.div
      className="absolute inset-x-[7vw] inset-y-[15vh] sm:inset-x-[18vw] sm:inset-y-[16vh]"
      initial={{ opacity: 0, scale: 1.12 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, ease: IN_OUT }}
    >
      <span className={`${c} left-0 top-0 border-l border-t`} />
      <span className={`${c} right-0 top-0 border-r border-t`} />
      <span className={`${c} bottom-0 left-0 border-b border-l`} />
      <span className={`${c} bottom-0 right-0 border-b border-r`} />
    </motion.div>
  )
}

function Hud() {
  const { hud } = useIntro()
  const confirmed = hud.status === 'IDENTITY CONFIRMED'
  return (
    <motion.div
      key="hud"
      className="pointer-events-none absolute inset-0 font-mono text-[10.5px] uppercase tracking-[0.16em] sm:text-[11px]"
      style={{ color: AMBER }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
    >
      <Corners />
      <div className="absolute inset-x-0 top-[10vh] flex justify-between px-[7vw] sm:px-[18vw]">
        <span className="flex items-center gap-2">
          <span className={`h-1.5 w-1.5 rounded-full bg-current ${confirmed ? '' : 'animate-pulse'}`} />
          {hud.status}
        </span>
        <span className="opacity-70">{tc(hud.t)}</span>
      </div>
      <dl className="absolute left-[7vw] top-1/2 hidden -translate-y-1/2 space-y-3 opacity-80 md:block">
        {[
          ['Landmarks', `${String(hud.landmarks).padStart(3, '0')} / ${LANDMARKS}`],
          ['Mesh', `${EDGES.toLocaleString('en')} edges · ${TRIS} faces`],
          ['Yaw', `${hud.yaw >= 0 ? '+' : '−'}${Math.abs(hud.yaw).toFixed(1)}°`],
          ['Model', 'MediaPipe face mesh'],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="opacity-50">{k}</dt>
            <dd className="mt-0.5 normal-case tracking-[0.08em]">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="absolute bottom-[10vh] left-[7vw] right-[7vw] sm:left-[18vw] sm:right-[18vw]">
        <AnimatePresence>
          {confirmed && (
            <motion.p
              className="mb-5 text-center text-[11px] tracking-[0.5em] text-ink sm:text-[13px]"
              initial={{ opacity: 0, letterSpacing: '0.9em' }}
              animate={{ opacity: 1, letterSpacing: '0.5em' }}
              transition={{ duration: 0.8, ease: IN_OUT }}
            >
              Saagnik Mondal
            </motion.p>
          )}
        </AnimatePresence>
        <div className="flex items-center gap-4">
          <span className="w-10 tabular-nums opacity-70">{Math.round(hud.progress * 100)}%</span>
          <span className="relative h-px flex-1 bg-[#FF8A3D]/25">
            <span className="absolute inset-y-0 left-0 bg-current" style={{ width: `${hud.progress * 100}%` }} />
          </span>
          <button
            onClick={skipIntro}
            className="pointer-events-auto rounded-full border border-current/40 px-3.5 py-1.5 tracking-[0.14em] transition-opacity hover:opacity-70"
          >
            Skip
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export default function Intro() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const holo = useRef<Hologram | null>(null)
  const { phase } = useIntro()
  const [gl, setGl] = useState(true)

  useEffect(() => {
    let dead = false
    const play = motionOK
    if (!play) setIntro({ phase: 'done' })
    import('./hologram')
      .then(({ createHologram }) =>
        createHologram(canvas.current!, {
          play,
          events: {
            onFrame: (hud) => setIntro({ hud }),
            onHandoff: () => setIntro({ phase: 'handoff' }),
            onSettled: () => setIntro({ phase: 'done' }),
          },
          // the hero's heading, measured against the canvas as it is shown
          name: async (n) => {
            const h1 = document.getElementById('hero-name')
            const c = canvas.current
            return h1 && c ? sampleName(h1, c.getBoundingClientRect(), n) : null
          },
        }),
      )
      .then((h) => {
        if (dead) return h.dispose()
        holo.current = h
        onSkip(() => h.skip())
        onReplay(() => {
          scrollTo(0, 0)
          setIntro({ phase: 'intro' })
          h.replay()
        })
      })
      .catch(() => {
        setGl(false)
        setIntro({ phase: 'done' })
      })
    return () => {
      dead = true
      holo.current?.dispose()
      holo.current = null
      onSkip(null)
      onReplay(null)
    }
  }, [])

  // while it plays the page holds still, and any intent to move on skips ahead
  useEffect(() => {
    if (phase !== 'intro') return
    holdScroll(true)
    const skip = () => skipIntro()
    const o = { passive: true } as AddEventListenerOptions
    addEventListener('wheel', skip, o)
    addEventListener('touchmove', skip, o)
    addEventListener('keydown', skip)
    return () => {
      holdScroll(false)
      removeEventListener('wheel', skip)
      removeEventListener('touchmove', skip)
      removeEventListener('keydown', skip)
    }
  }, [phase])

  // while the name forms the canvas lies over the hero, blended as light (its black adds
  // nothing) so the page shows through; once the real heading has taken over it is hidden
  useEffect(() => {
    const el = layer.current!
    el.style.visibility = ''
    if (phase !== 'done') return
    const id = setTimeout(() => (el.style.visibility = 'hidden'), 1000)
    return () => clearTimeout(id)
  }, [phase])

  const playing = phase === 'intro'
  return (
    <>
      <div
        ref={layer}
        aria-hidden
        className={`dark inset-x-0 top-0 h-[100lvh] overflow-hidden ${playing ? 'fixed z-[90] bg-black' : 'pointer-events-none absolute z-[11] mix-blend-screen'}`}
        style={{ display: gl ? undefined : 'none' }}
      >
        <canvas ref={canvas} className="block h-[100lvh] w-full" />
      </div>
      {/* cinema bars */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-[96] h-[8vh] bg-black"
        initial={{ y: 0 }}
        animate={{ y: playing ? 0 : '-100%' }}
        transition={{ duration: 0.9, ease: IN_OUT }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[96] h-[8vh] bg-black"
        initial={{ y: 0 }}
        animate={{ y: playing ? 0 : '100%' }}
        transition={{ duration: 0.9, ease: IN_OUT }}
      />
      <div className={`dark fixed inset-0 z-[95] ${playing ? '' : 'pointer-events-none'}`} onClick={playing ? skipIntro : undefined}>
        <AnimatePresence>{playing && <Hud />}</AnimatePresence>
      </div>
    </>
  )
}
