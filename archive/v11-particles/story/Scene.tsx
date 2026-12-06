// A project as a scene: the screen holds still while you scroll, and each step of the
// project plays as a beat. The particles reshape to show the step; its number counts up
// beside it. Act titles open each part of the page.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll } from 'framer-motion'
import type { Chapter } from '../data/portfolio'
import { source } from '../data/sources'
import { motionOK } from '../lib/scroll'
import { ArrowUpRight, Cite, EASE, Reveal, Rise } from '../ui/kit'
import { BEATS } from './beats'
import { Field, type Box } from './field'
import { Shape, type Tag } from './shape'

const AMBER = '#FF8A3D'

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

/** HUD brackets around the stage, as in the opening. */
function Corners() {
  const c = 'absolute h-5 w-5 border-amber/50'
  return (
    <>
      <span className={`${c} -left-3 -top-3 border-l border-t`} />
      <span className={`${c} -right-3 -top-3 border-r border-t`} />
      <span className={`${c} -bottom-3 -left-3 border-b border-l`} />
      <span className={`${c} -bottom-3 -right-3 border-b border-r`} />
    </>
  )
}

export function Scene({ c, index }: { c: Chapter; index: number }) {
  const ref = useRef<HTMLElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const field = useRef<Field | null>(null)
  const steps = c.steps.length
  const beats = BEATS[c.id]
  const [beat, setBeat] = useState(0)
  const [tags, setTags] = useState<Tag[]>([])
  const [box, setBox] = useState<Box | null>(null)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (p) => setBeat(Math.min(steps - 1, Math.max(0, Math.floor(p * steps)))))

  // the field: made once, drawn only while the scene is on screen
  useEffect(() => {
    const el = cv.current!
    const narrow = matchMedia('(max-width: 767px)').matches
    const n = narrow ? 1700 : 2200
    const aspect = narrow ? Math.max(0.9, (innerWidth * 0.92) / (innerHeight * 0.42)) : 1.45
    const place = (w: number, h: number): Box => {
      const r = narrow ? { x: w * 0.04, y: h * 0.09, w: w * 0.92, h: h * 0.42 } : { x: w * 0.45, y: h * 0.14, w: w * 0.51, h: h * 0.72 }
      const bw = Math.min(r.w, r.h * aspect)
      const bh = bw / aspect
      return { x: r.x + (r.w - bw) / 2, y: r.y + (r.h - bh) / 2, w: bw, h: bh }
    }
    const f = new Field(el, n, aspect, place, !motionOK)
    field.current = f
    setBox(f.box)
    const onResize = () => {
      f.resize()
      setBox({ ...f.box })
    }
    addEventListener('resize', onResize)
    const io = new IntersectionObserver(([e]) => f.run(e.isIntersecting), { rootMargin: '10% 0px' })
    io.observe(el)
    return () => {
      io.disconnect()
      removeEventListener('resize', onResize)
      f.dispose()
      field.current = null
    }
  }, [])

  // each beat reshapes the field
  useEffect(() => {
    const f = field.current
    if (!f) return
    const s = new Shape(f.n, f.aspect)
    const t = beats[beat]?.(s) ?? []
    f.set(s)
    setTags(t)
  }, [beat, beats, box === null])

  const step = c.steps[beat]
  const cite = step.value && source(`${c.id}:${beat}`) ? <Cite k={`${c.id}:${beat}`} /> : null

  return (
    <section ref={ref} id={`card-${c.id}`} className="relative z-10" style={{ height: `${steps * 60 + 100}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* a soft amber light behind the stage */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 50% 45% at 70% 50%, rgba(255,138,61,0.07), transparent 70%)' }}
        />
        <canvas ref={cv} className="absolute inset-0 h-full w-full" aria-hidden />
        {box && (
          <div className="pointer-events-none absolute" style={{ left: box.x, top: box.y, width: box.w, height: box.h }} aria-hidden>
            <Corners />
            <AnimatePresence>
              {tags.map((g, i) => (
                <motion.span
                  key={`${beat}-${i}`}
                  className="absolute whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.14em] sm:text-[11px]"
                  style={{
                    left: `${g.x * 100}%`,
                    top: `${g.y * 100}%`,
                    color: g.hot ? '#FFD2AE' : AMBER,
                    translate: g.a === 'r' ? '-100% -50%' : g.a === 'l' ? '0 -50%' : '-50% -50%',
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: g.hot ? 1 : 0.8 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.6, delay: 0.7 }}
                >
                  {g.t}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        )}

        <div className="page relative flex h-full flex-col pb-7 pt-20 md:justify-center md:pb-10">
          <div className="mt-auto md:mt-0 md:w-[40%]">
            <p className="flex items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.2em] text-amber sm:text-[11px]">
              <span>Scene {String(index + 1).padStart(2, '0')}</span>
              <span className="h-px w-8 bg-amber/40" />
              <span className="text-mute">{c.code}</span>
              <span className="text-mute">{c.year}</span>
            </p>
            <h3 className="mt-4 font-serif text-[clamp(1.9rem,4vw,4.4rem)] leading-[0.98] tracking-[-0.01em]">{c.title}</h3>
            <p className="mt-3 hidden max-w-[30rem] text-[14.5px] leading-relaxed text-ink/55 md:block">{c.summary}</p>

            <div className="mt-6 min-h-[8.5rem] border-t border-line pt-5 md:mt-9 md:min-h-[12rem] md:pt-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={beat}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  {step.label && <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.22em] text-amber">{step.label}</p>}
                  {step.value && (
                    <p className="text-[clamp(2.3rem,5.4vw,5.4rem)] font-medium leading-[0.95] tracking-[-0.05em] text-amber">
                      <CountUp v={step.value} />
                      {cite}
                    </p>
                  )}
                  <p
                    className={
                      step.value
                        ? 'mt-3 max-w-[30rem] text-[clamp(0.98rem,1.25vw,1.2rem)] leading-snug text-ink/80'
                        : 'max-w-[30rem] font-serif text-[clamp(1.5rem,2.6vw,2.4rem)] leading-[1.12] text-ink/90'
                    }
                  >
                    {step.text}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <div className="flex flex-1 gap-1">
                {c.steps.map((_, i) => (
                  <span key={i} className={`h-[2px] flex-1 transition-colors duration-500 ${i <= beat ? 'bg-amber' : 'bg-ink/15'}`} />
                ))}
              </div>
              <span className="font-mono text-[10.5px] tabular-nums tracking-[0.14em] text-mute">
                {String(beat + 1).padStart(2, '0')} / {String(steps).padStart(2, '0')}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 font-mono text-[10.5px] uppercase tracking-[0.12em] text-mute">
              <span>{c.tech.join(' · ')}</span>
              {c.link ? (
                <a href={c.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-ink hover:text-amber">
                  Code <ArrowUpRight />
                </a>
              ) : (
                <span>{c.note}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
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
