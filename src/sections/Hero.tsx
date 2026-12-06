// The hero and the statement. The opening ends here in the dark: its particles form the name.
// Then the lights come up and the page turns light. Words marked `data-mark` are what the
// agent cursors highlight as they work.
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { profile } from '../data/portfolio'
import { replayIntro, useIntro } from '../intro/store'
import { motionOK } from '../lib/scroll'
import { EASE, copyText } from '../ui/kit'

/** True once the opening has finished and the lights have come up. */
export function useLit() {
  const { phase } = useIntro()
  const [lit, setLit] = useState(false)
  useEffect(() => {
    if (phase !== 'done') return setLit(false)
    const id = setTimeout(() => setLit(true), motionOK ? 1500 : 0)
    return () => clearTimeout(id)
  }, [phase])
  return lit
}

export function EmailChip({ label = 'Copy email' }: { label?: string }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    if (await copyText(profile.email)) {
      setDone(true)
      setTimeout(() => setDone(false), 1800)
    } else location.href = `mailto:${profile.email}`
  }
  return (
    <button onClick={copy} className="chip">
      <b>›</b> {done ? 'Copied' : label}
    </button>
  )
}

const NOTES: [string, string, string][] = [
  ['', 'checks its own answers', 'card-scrag'],
  ['agents that ', 'can’t be tricked', 'card-agent'],
  ['and vision that ', 'runs on your device', 'card-isl'],
]

export default function Hero() {
  const { phase } = useIntro()
  const lit = useLit()
  const up = (d: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: lit ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
    transition: { duration: 1, delay: d, ease: EASE },
  })
  // the name fades in once the particles have formed it, still glowing, and the glow dies away
  const on = phase === 'done'
  const named = (d: number) => ({
    initial: { opacity: 0, textShadow: '0 0 0.3em rgba(255,138,61,0.9)' },
    animate: on
      ? { opacity: 1, textShadow: ['0 0 0.3em rgba(255,138,61,0.9)', '0 0 0em rgba(255,138,61,0)'] }
      : { opacity: 0, textShadow: '0 0 0.3em rgba(255,138,61,0.9)' },
    transition: on ? { opacity: { duration: 0.75, delay: d, ease: EASE }, textShadow: { duration: 1.8, delay: d + 0.2, ease: EASE } } : { duration: 0.2 },
  })

  return (
    <>
      <section
        id="top"
        className={`relative z-10 h-[100svh] min-h-[620px] text-ink transition-colors duration-[1600ms] ease-out ${lit ? 'bg-transparent' : 'dark bg-paper'}`}
      >
        <div className="page flex h-full flex-col pb-10 pt-24">
          <motion.div {...up(0.1)} className="flex flex-wrap justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
            <span>{profile.role}</span>
            <span>{profile.tagline}</span>
          </motion.div>

          {/* the opening's particles form this heading, then it fades in where they land */}
          <h1 id="hero-name" className="relative mt-auto text-[clamp(4.3rem,12.6vw,13.4rem)] font-medium leading-[0.86] tracking-[-0.05em] transition-colors duration-[1600ms]">
            <motion.span data-name-line {...named(0)} className="block">
              Saagnik
            </motion.span>
            <motion.span data-name-line {...named(0.08)} className="block pl-[0.06em] font-serif font-normal italic tracking-[-0.02em] text-amber transition-colors duration-[1600ms]">
              Mondal
            </motion.span>
          </h1>

          <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
            <motion.p {...up(0.25)} className="max-w-[34rem] text-[clamp(1.2rem,1.8vw,1.6rem)] leading-[1.3] tracking-[-0.015em]">
              I build <span data-mark>AI agents</span>, <span data-mark>LLM apps</span> and <span data-mark>on-device AI</span>.
            </motion.p>
            <motion.div {...up(0.35)} className="flex flex-wrap items-center gap-2">
              <EmailChip />
              <a href={profile.github} target="_blank" rel="noreferrer" className="chip">
                <b>›</b> github
              </a>
              <button onClick={replayIntro} className="ml-2 font-mono text-[11px] uppercase tracking-[0.12em] text-mute hover:text-ink">
                ↺ Replay intro
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* the statement, with numbered notes that jump to the work */}
      <section id="about" data-swarm className="relative z-10 py-[18svh]">
        <div className="page">
          <p className="max-w-[74rem] font-serif text-[clamp(2.5rem,5.6vw,6rem)] leading-[1.04] tracking-[-0.015em]">
            <span data-drop className="inline-block">AI that</span>{' '}
            {NOTES.map(([lead, t, id], i) => (
              <span key={id} data-drop className="inline">
                {lead}
                <span data-mark>{t}</span>
                <a href={`#${id}`} className="ml-1 align-super font-mono text-[0.2em] tracking-normal text-mute hover:text-ink">
                  ({i + 1})
                </a>
                {i < 2 ? ', ' : '.'}
              </span>
            ))}
          </p>
          <div data-drop className="mt-16 flex flex-wrap gap-x-10 gap-y-3 font-mono text-[11px] uppercase tracking-[0.14em]">
            <span className="text-mute">Contents</span>
            {[
              ['Work', '#work'],
              ['How I build', '#how'],
              ['Code', '#code'],
              ['Papers', '#papers'],
              ['Contact', '#contact'],
            ].map(([l, h]) => (
              <a key={h} href={h} className="text-ink/70 hover:text-ink">
                {l}
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
