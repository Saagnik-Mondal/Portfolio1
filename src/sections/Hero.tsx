// The hero, the statement and what it means. The opening ends here in the dark: its particles
// form the name. Then the lights come up and agents type the rest of the page in (`data-type`,
// `data-block`, see ui/build.ts). Highlights (`data-mark`) are drawn once their words are in.
// The statement's (1) (2) (3) are footnotes for the numbered blocks below it.
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { profile } from '../data/portfolio'
import { replayIntro, useIntro } from '../intro/store'
import { motionOK } from '../lib/scroll'
import { EASE, copyText } from '../ui/kit'
import { PALETTE } from '../ui/build'
import { href, writeupFor } from '../data/writeups'

/** True once the opening has finished and the lights have come up. */
export function useLit() {
  const { phase } = useIntro()
  const [lit, setLit] = useState(false)
  useEffect(() => {
    if (phase !== 'done') return setLit(false)
    const id = setTimeout(() => setLit(true), motionOK && !location.pathname.startsWith('/notes') ? 1500 : 0)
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

/** A highlighted phrase, in one of the highlighter colours. */
export const M = ({ c, children }: { c: number; children: ReactNode }) => (
  <span data-mark style={{ '--hl': PALETTE[c % PALETTE.length] } as CSSProperties}>
    {children}
  </span>
)

/** A link marked in two colours, which swap on hover. */
export function HlLink({ to, a, b, c = 0 }: { to: string; a: string; b: string; c?: number }) {
  const style = { '--c1': PALETTE[c % PALETTE.length], '--c2': PALETTE[(c + 2) % PALETTE.length] } as CSSProperties
  return (
    <a href={to} className="hl-link" style={style}>
      <span className="a">{a}</span> <span className="b">{b}</span>
    </a>
  )
}

const Fn = ({ n }: { n: number }) => <sup className="ml-[0.08em] align-super font-mono text-[0.2em] tracking-normal text-ink/60">({n})</sup>

// what the statement's numbers point to, like content.software's numbered product notes
const WHAT: { lead: string; body: string; id: 'scrag' | 'agent' | 'isl'; see: string }[] = [
  {
    lead: 'Self-checking AI',
    body: 'Our team’s chatbot uses RAG: it finds the right pages first, answers only from them, and checks every sentence against them before you see it.',
    id: 'scrag',
    see: '#card-scrag',
  },
  {
    lead: 'Safe agents',
    body: 'AI assistants read web pages, and a page can hide instructions for them. I found one that could make an open-source assistant hand over your account keys, and blocked it.',
    id: 'agent',
    see: '#card-agent',
  },
  {
    lead: 'On-device vision',
    body: 'The sign-language model reads 21 points on each hand and runs inside your browser, so no video leaves your device.',
    id: 'isl',
    see: '#card-isl',
  },
]

export default function Hero() {
  const { phase } = useIntro()
  // the name fades in once the particles have formed it, still glowing, and the glow dies away
  const on = phase === 'done'
  const lit = useLit()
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
          <div className="flex flex-wrap justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
            <span data-type>{profile.role}</span>
            <span data-type>{profile.tagline}</span>
          </div>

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
            <p data-type className="max-w-[34rem] text-[clamp(1.2rem,1.8vw,1.6rem)] leading-[1.3] tracking-[-0.015em]">
              I build <M c={0}>AI agents</M>, <M c={1}>LLM apps</M> and <M c={2}>on-device AI</M>.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <span data-block className="inline-flex">
                <EmailChip />
              </span>
              <a data-block href={profile.github} target="_blank" rel="noreferrer" className="chip">
                <b>›</b> github
              </a>
              <button data-type onClick={replayIntro} className="ml-2 font-mono text-[11px] uppercase tracking-[0.12em] text-mute hover:text-ink">
                ↺ Replay intro
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* the statement; its numbers are footnotes for the blocks below */}
      <section id="about" className="relative z-10 pt-[18svh]">
        <div className="page">
          <p data-type className="max-w-[74rem] font-serif text-[clamp(2.5rem,5.6vw,6rem)] leading-[1.04] tracking-[-0.015em]">
            AI that <M c={0}>checks its own answers</M>
            <Fn n={1} />, agents that <M c={1}>can’t be tricked</M>
            <Fn n={2} />, and vision that <M c={3}>runs on your device</M>
            <Fn n={3} />.
          </p>
          <nav data-type aria-label="Contents" className="mt-16 flex flex-wrap gap-x-10 gap-y-3 font-mono text-[11px] uppercase tracking-[0.14em]">
            <span className="text-mute">Contents</span>
            {[
              ['Work', '#work'],
              ['How I build', '#how'],
              ['Code', '#code'],
              ['Write-ups', '#writeups'],
              ['FAQs', '#faqs'],
              ['Contact', '#contact'],
            ].map(([l, h]) => (
              <a key={h} href={h} className="text-ink/70 hover:text-ink">
                {l}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section id="what" className="relative z-10 py-[14svh]">
        <div className="page grid gap-14 md:grid-cols-3 md:gap-10">
          {WHAT.map((w, i) => {
            const wu = writeupFor(w.id)!
            const cut = wu.title.split(' ')
            return (
              <div key={w.id} data-explain={w.id}>
                <p data-type className="font-mono text-[12px] text-mute">
                  ({i + 1})
                </p>
                {i === 0 ? (
                  <p data-type data-notes-demo="RAG" className="mt-5 max-w-[26rem] text-[15.5px] leading-relaxed text-ink/80">
                    <span className="font-medium text-ink">Self-checking AI — </span>Our team’s chatbot uses RAG: it finds the right pages first, answers only from them, and checks every sentence against them before you see it.
                  </p>
                ) : (
                  <p data-type className="mt-5 max-w-[26rem] text-[15.5px] leading-relaxed text-ink/80">
                    <span className="font-medium text-ink">{w.lead} — </span>
                    {w.body}
                  </p>
                )}
                <div data-type className="mt-7 flex flex-col items-start gap-2.5 font-serif text-[1.3rem] leading-[1.25]">
                  <HlLink to={href(wu.slug)} a={cut.slice(0, 2).join(' ')} b={cut.slice(2).join(' ')} c={i} />
                  <HlLink to={w.see} a="See it" b="working" c={i + 1} />
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </>
  )
}
