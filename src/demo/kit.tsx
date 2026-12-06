// Pieces for the live windows: each AI system is shown doing its job, as a short replay that
// plays while it is on screen and loops. The content inside a replay is an example; the
// results beside it are the real ones.
import { useEffect, useState, type ReactNode, type RefObject } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { motionOK } from '../lib/scroll'

export const OK = '#7EE0A1'
export const BAD = '#FF6B5E'

/**
 * Steps through frames (each lasting its ms) while `ref` is on screen, then starts over.
 * Returns the frame and how many times it has looped (a key to replay from scratch).
 */
export function useScript(frames: readonly number[], ref: RefObject<Element>) {
  const seen = useInView(ref, { margin: '-12% 0px' })
  const [s, setS] = useState({ f: motionOK ? 0 : frames.length - 1, loop: 0 })
  useEffect(() => {
    if (!motionOK || !seen) return
    const id = setTimeout(() => setS(({ f, loop }) => (f + 1 < frames.length ? { f: f + 1, loop } : { f: 0, loop: loop + 1 })), frames[s.f])
    return () => clearTimeout(id)
  }, [s, seen, frames])
  return s
}

/** Text that types itself out, with a caret while it types. */
export function Type({ text, cps = 48, className = '' }: { text: string; cps?: number; className?: string }) {
  const [n, setN] = useState(motionOK ? 0 : text.length)
  useEffect(() => {
    if (!motionOK) return
    setN(0)
    let i = 0
    const id = setInterval(() => {
      i += 1
      setN(i)
      if (i >= text.length) clearInterval(id)
    }, 1000 / cps)
    return () => clearInterval(id)
  }, [text, cps])
  return (
    <span className={className}>
      {text.slice(0, n)}
      {n < text.length && <span className="ml-px inline-block h-[1em] w-[0.45em] translate-y-[0.15em] animate-pulse bg-amber" />}
    </span>
  )
}

/** Shows its children from frame `at` on, fading them in. */
export function At({ f, at, until, children, className = '' }: { f: number; at: number; until?: number; children: ReactNode; className?: string }) {
  const on = f >= at && (until === undefined || f < until)
  return (
    <AnimatePresence initial={false}>
      {on && (
        <motion.div
          className={className}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** An app window: title bar, a fixed-height body, and a small note underneath. */
export function Window({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <div className="dark overflow-hidden rounded-xl border border-black/10 bg-[#0F0D0B] text-ink shadow-[0_40px_100px_-30px_rgba(60,30,10,0.45)]">
      <div className="flex items-center gap-3 border-b border-ink/10 bg-ink/[0.025] px-4 py-2.5">
        <span className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-2.5 w-2.5 rounded-full bg-ink/15" />
          ))}
        </span>
        <span className="truncate font-mono text-[11px] tracking-[0.06em] text-ink/60">{title}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-amber">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber" />
          Live replay
        </span>
      </div>
      <div className="relative h-[500px] overflow-hidden font-mono text-[12px] leading-relaxed text-ink/80 sm:h-[470px] sm:text-[12.5px]">{children}</div>
      <div className="border-t border-ink/10 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mute">{note}</div>
    </div>
  )
}

/** The system's pipeline as a strip of stages; the one the replay is in lights up. */
export function Flow({ stages, at }: { stages: string[]; at: number }) {
  return (
    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.12em]">
      {stages.map((s, i) => (
        <span key={s} className="flex items-center gap-1.5">
          <span
            className={`rounded-[4px] border px-2 py-1 transition-colors duration-300 ${
              i === at ? 'border-amber bg-amber/15 text-amber' : i < at ? 'border-ink/20 text-ink/70' : 'border-ink/10 text-ink/35'
            }`}
          >
            {s}
          </span>
          {i < stages.length - 1 && <span className={i < at ? 'text-amber/70' : 'text-ink/25'}>─▶</span>}
        </span>
      ))}
    </div>
  )
}

/** A small coloured status mark. */
export function Mark({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-[3px] px-1.5 py-px text-[10px] uppercase tracking-[0.12em]" style={{ color: ok ? OK : BAD, background: ok ? 'rgba(126,224,161,0.1)' : 'rgba(255,107,94,0.12)' }}>
      {ok ? '✓' : '✗'} {children}
    </span>
  )
}
