// Shared pieces for the page's acts: act title cards and numbers that count up.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useInView } from 'framer-motion'
import { motionOK } from '../lib/scroll'
import { EASE, Reveal, Rise } from './kit'

/** A number that counts up from zero, keeping its own format ("10,895 × 468", "1.02%"). */
export function CountUp({ v, go = true }: { v: string; go?: boolean }) {
  const [t, setT] = useState(motionOK ? 0 : 1)
  useEffect(() => {
    if (!motionOK || !go) return
    setT(0)
    let raf = 0
    const s = performance.now()
    const f = (n: number) => {
      const k = Math.min(1, (n - s) / 1000)
      setT(1 - (1 - k) ** 3)
      if (k < 1) raf = requestAnimationFrame(f)
    }
    raf = requestAnimationFrame(f)
    return () => cancelAnimationFrame(raf)
  }, [v, go])
  const out = v.replace(/\d[\d,]*(\.\d+)?/g, (m) => {
    const num = parseFloat(m.replace(/,/g, ''))
    const dec = m.split('.')[1]?.length ?? 0
    const x = num * t
    return m.includes(',') ? Math.round(x).toLocaleString('en') : x.toFixed(dec)
  })
  return (
    <span className="tabular-nums" aria-label={v}>
      {out}
    </span>
  )
}

/** The opening card of an act. */
export function ActTitle({ act, title, note }: { act: string; title: string; note?: ReactNode }) {
  return (
    <div className="relative z-10 flex min-h-[86svh] flex-col justify-center py-[14svh]">
      <div className="page">
        <div className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.3em] text-amber">
          <span>{act}</span>
          <motion.span
            className="h-px flex-1 origin-left bg-amber/40"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.6, ease: EASE }}
          />
        </div>
        <Rise text={title} className="mt-10 font-serif text-[clamp(4rem,12vw,13rem)] leading-[0.88] tracking-[-0.02em]" />
        {note && (
          <Reveal delay={0.35} className="mt-10 max-w-[38rem]">
            <p className="text-[clamp(1rem,1.3vw,1.2rem)] leading-relaxed text-ink/65">{note}</p>
          </Reveal>
        )}
      </div>
    </div>
  )
}

/** Counts up once it scrolls into view. */
export function CountInView({ v }: { v: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '-60px' })
  return (
    <span ref={ref}>
      <CountUp v={v} go={seen} />
    </span>
  )
}
