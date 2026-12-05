import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { profile } from '../data/portfolio'
import { LINE_NAME } from '../chess/line'
import Denoise from '../intro/Denoise'
import { T, alphaBar, skipIntro, useIntro } from '../intro/store'
import { Notation } from '../ui/Notation'
import { ArrowRight, Cite, EASE } from '../ui/kit'

// the noise schedule as a small curve: signal left (up) against the step (right to left)
const CURVE = Array.from({ length: 41 }, (_, k) => {
  const t = (k / 40) * T
  return `${k ? 'L' : 'M'}${(120 - (k / 40) * 120).toFixed(1)} ${(34 - alphaBar(t) * 30).toFixed(1)}`
}).join(' ')

/** Bottom right of the hero: the step counter while it runs, then what just happened. */
function Readout() {
  const { phase, t } = useIntro()
  const ab = alphaBar(t)
  return (
    <AnimatePresence mode="wait">
      {phase === 'noise' ? (
        <motion.div key="run" exit={{ opacity: 0, transition: { duration: 0.4 } }} className="font-mono text-[11.5px] text-paper/60">
          <svg viewBox="-2 0 124 38" className="mb-3 h-[38px] w-[124px] overflow-visible" aria-hidden>
            <path d={CURVE} fill="none" stroke="rgba(242,239,233,0.3)" strokeWidth={1} />
            <circle cx={120 - (t / T) * 120} cy={34 - ab * 30} r={3} fill="#FF4F00" />
          </svg>
          <p>
            t = <span className="text-paper">{String(t).padStart(4, '0')}</span> / {T}
          </p>
          <p className="mt-1">signal {(ab * 100).toFixed(1)}% · noise {(100 - ab * 100).toFixed(1)}%</p>
        </motion.div>
      ) : (
        <motion.p
          key="done"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="max-w-[22rem] font-mono text-[11.5px] leading-relaxed text-paper/55"
        >
          Rendered in your browser: random noise, run back through a {T}-step cosine diffusion schedule until only the signal is
          left. {matchMedia('(pointer: fine)').matches ? 'Move your cursor over' : 'Drag a finger across'} the knight.
        </motion.p>
      )}
    </AnimatePresence>
  )
}

export default function Hero() {
  const name = useRef<HTMLHeadingElement>(null)
  const knight = useRef<HTMLDivElement>(null)
  const { phase } = useIntro()
  const done = phase === 'done'

  // any intent to move on finishes the opening
  useEffect(() => {
    const skip = () => skipIntro()
    const o = { passive: true } as AddEventListenerOptions
    addEventListener('wheel', skip, o)
    addEventListener('touchmove', skip, o)
    addEventListener('keydown', skip)
    return () => {
      removeEventListener('wheel', skip)
      removeEventListener('touchmove', skip)
      removeEventListener('keydown', skip)
    }
  }, [])

  const up = (d: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: done ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
    transition: { duration: 0.9, delay: 0.25 + d, ease: EASE },
  })

  return (
    <>
      <section id="top" className="relative z-10 h-[100svh] min-h-[600px] overflow-hidden bg-night text-paper">
        <Denoise name={name} knight={knight} />
        {/* where the knight forms */}
        <div
          ref={knight}
          aria-hidden
          className="pointer-events-none absolute right-[7%] top-[19%] aspect-[86/104] h-[24%] md:right-[6%] md:top-[16%] md:h-[56%]"
        />
        <div className="page relative flex h-full flex-col pb-8 pt-20 md:pt-24">
          <motion.p {...up(0)} className="label text-paper/55">
            {profile.roleLong} · {profile.tagline}
          </motion.p>
          <h1
            ref={name}
            className="display mt-auto text-[clamp(4.1rem,13.2vw,14rem)] transition-opacity duration-1000"
            style={{ opacity: done ? 1 : 0 }}
          >
            <span className="block">Saagnik</span>
            <span className="block">Mondal</span>
          </h1>
          <div className="mt-8 grid items-end gap-6 md:grid-cols-12">
            <motion.p {...up(0.15)} className="font-serif text-[clamp(1.7rem,2.9vw,2.7rem)] italic leading-[1.05] md:col-span-7">
              I build models that <span className="not-italic text-signal">hold up</span> on data they've never seen.
            </motion.p>
            <div className="flex min-h-[6.5rem] items-end justify-between gap-6 md:col-span-5 md:justify-end">
              <Readout />
              {!done && (
                <button
                  onClick={skipIntro}
                  className="shrink-0 rounded-full border border-paper/30 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-paper/75 transition-colors hover:border-paper hover:text-paper"
                >
                  Skip
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* in short */}
      <section id="about" className="relative z-10 scroll-mt-16 py-[14svh]">
        <div className="page grid gap-8 lg:grid-cols-12">
          <p className="label lg:col-span-3">
            <span className="text-ink">00</span>&nbsp;&nbsp; In short
          </p>
          <div className="lg:col-span-9">
            <p className="text-[clamp(1.6rem,2.9vw,2.8rem)] font-medium leading-[1.14] tracking-[-0.03em]">
              Final-year computer science student at JGEC. Lead author of a paper on calibrated disease diagnosis, with a{' '}
              <span className="text-signal">1.02%</span> expected calibration error
              <Cite k="paper0:1" />. Co-author of a study on reranking evidence for RAG, under review at ICRCICN 2027. I build the systems
              too: a sign-language video call that is <span className="text-signal">79.3%</span> accurate on signers it never saw
              <Cite k="isl:4" />.
            </p>
            <div className="mt-10 flex flex-wrap gap-2">
              <a href="#research" className="btn-solid">
                Read the research <ArrowRight />
              </a>
              <a href="#contact" className="btn">
                Get in touch
              </a>
            </div>
            <p className="mt-12 max-w-[40rem] border-t border-line pt-5 text-[13.5px] leading-relaxed text-mute">
              Off the board: the knight is my favourite piece, and my favourite opening as Black is {LINE_NAME}, <Notation />. I play,
              and I am writing my own chess engine.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
