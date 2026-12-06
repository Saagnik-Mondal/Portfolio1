import { motion } from 'framer-motion'
import { profile } from '../data/portfolio'
import { LINE_NAME } from '../chess/line'
import { replayIntro, useIntro } from '../intro/store'
import { Notation } from '../ui/Notation'
import { ArrowRight, Cite, EASE } from '../ui/kit'

export default function Hero() {
  const { phase } = useIntro()
  const shown = phase !== 'intro'
  const up = (d: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    transition: { duration: 1.1, delay: 0.95 + d, ease: EASE },
  })
  // the name stays put and fades in once the particles have formed it, still glowing from
  // the flare, and the glow dies away once
  const on = phase === 'done'
  const named = (d: number) => ({
    initial: { opacity: 0, textShadow: '0 0 0.3em rgba(255,138,61,0.9)' },
    animate: on
      ? { opacity: 1, textShadow: ['0 0 0.3em rgba(255,138,61,0.9)', '0 0 0em rgba(255,138,61,0)'] }
      : { opacity: 0, textShadow: '0 0 0.3em rgba(255,138,61,0.9)' },
    transition: on
      ? { opacity: { duration: 0.75, delay: d, ease: EASE }, textShadow: { duration: 1.8, delay: d + 0.2, ease: EASE } }
      : { duration: 0.2 },
  })

  return (
    <>
      {/* the hologram canvas from the opening sits behind this section */}
      <section id="top" className="relative z-10 h-[100svh] min-h-[620px] text-ink">
        <div className="page flex h-full flex-col pb-8 pt-24 sm:pb-10">
          <motion.div {...up(0)} className="label flex flex-wrap justify-between gap-2 text-ink/55">
            <span>{profile.roleLong}</span>
            <span>{profile.tagline}</span>
          </motion.div>

          {/* the opening's particles form this heading, then it fades in where they land */}
          <h1 id="hero-name" className="relative mt-auto text-[clamp(4.3rem,12.6vw,13.4rem)] font-medium leading-[0.86] tracking-[-0.05em]">
            <motion.span data-name-line {...named(0)} className="block">
              Saagnik
            </motion.span>
            <motion.span data-name-line {...named(0.08)} className="block pl-[0.06em] font-serif font-normal italic tracking-[-0.02em] text-[#FFB27A]">
              Mondal
            </motion.span>
          </h1>

          <div className="mt-10 grid items-end gap-8 md:grid-cols-12">
            <motion.p {...up(0.22)} className="text-[clamp(1.25rem,1.9vw,1.75rem)] font-medium leading-[1.2] tracking-[-0.02em] md:col-span-6">
              I build AI that <span className="text-signal">works</span> outside the demo.
            </motion.p>
            <motion.div {...up(0.3)} className="flex flex-wrap gap-2 md:col-span-4">
              <a href="#projects" className="btn-solid">
                See the systems <ArrowRight />
              </a>
              <a href="#contact" className="btn border-ink/40">
                Get in touch
              </a>
            </motion.div>
            <motion.div {...up(0.38)} className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/50 md:col-span-2 md:justify-end">
              <button onClick={replayIntro} className="transition-colors hover:text-ink">
                ↺ Replay intro
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* a title strip between the hero and the page */}
      <div className="relative z-10 overflow-hidden border-y border-line py-6" aria-hidden>
        <div className="marquee">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {['LLMs', 'RAG', 'AI agents', 'On-device AI', 'Evaluation', 'MLOps'].map((w, i) => (
                <span key={w} className="flex items-center font-serif text-[clamp(2.6rem,6vw,5.5rem)] leading-none">
                  <span className={i % 2 ? 'italic text-amber' : 'outline-text'}>{w}</span>
                  <span className="mx-8 text-[0.4em] text-amber">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* in short */}
      <section id="about" className="relative z-10 scroll-mt-16 py-[14svh]">
        <div className="page grid gap-8 lg:grid-cols-12">
          <p className="label lg:col-span-3">
            <span className="text-ink">00</span>&nbsp;&nbsp; In short
          </p>
          <div className="lg:col-span-9">
            <p className="text-[clamp(1.6rem,2.9vw,2.8rem)] font-medium leading-[1.14] tracking-[-0.03em]">
              I'm an AI engineer in my final year at JGEC. I build AI you can trust: chatbots that check their own answers, a
              sign-language model that runs in the browser (<span className="text-signal">79.3%</span> right on people it never saw
              <Cite k="isl:3" />), and the safety and monitoring around them.
            </p>
            <div className="mt-10 flex flex-wrap gap-2">
              <a href="#projects" className="btn-solid">
                See the systems <ArrowRight />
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
