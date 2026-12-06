// The rest of the page, kept short: how I build (three ASCII diagrams), the code and its real
// results, the papers, the write-ups, FAQs and contact. Agents type it all in (ui/build.ts).
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { education, profile, publications } from '../data/portfolio'
import { ArrowUpRight } from '../ui/kit'
import { EmailChip } from './Hero'
import { PALETTE, boxAndDo } from '../ui/build'
import { POSTS, WRITEUPS, catHref, href, topicHref, writeup } from '../data/writeups'
import { motionOK } from '../lib/scroll'

const H2 = ({ children }: { children: ReactNode }) => (
  <h2 data-type className="font-serif text-[clamp(3rem,7vw,7.5rem)] leading-none tracking-[-0.02em]">
    {children}
  </h2>
)

// ---------------------------------------------------------------- how I build
const HOW: { title: string; art: string; lines: [string, string][] }[] = [
  {
    title: 'LLMs that check themselves.',
    art: `   question
      │
  ┌───▼────┐    ┌────────┐
  │ search │───▶│ answer │
  └────────┘    └───┬────┘
      ▲             │
  ┌───┴─────┐   ┌───▼───┐
  │ rewrite │◀──│ check │
  └─────────┘   └───────┘`,
    lines: [
      ['Retrieval', 'by words and by meaning, so the model reads the right pages.'],
      ['Checking', 'every sentence against its sources before anyone sees it.'],
    ],
  },
  {
    title: 'Agents that stay safe.',
    art: `  web page
  ┌──────────┐
  │ ░░░░░░░░ │   ┌───────┐
  │ ▓ hidden │──▶│ agent │──▶ tools
  │ ░░░░░░░░ │   └───┬───┘
  └──────────┘       │
               ┌─────▼─────┐
               │ deny-list │ ✕ secrets
               └───────────┘`,
    lines: [
      ['Prompt injection', 'found, reproduced and blocked in an open-source agent.'],
      ['Tests', 'that prove the secrets stay locked.'],
    ],
  },
  {
    title: 'AI on the device.',
    art: `   camera
      │
  ┌───▼──────────────┐
  │ 21 points / hand │
  └───┬──────────────┘
  ┌───▼────────┐
  │ model.onnx │  in the browser
  └───┬────────┘
      ▼
   text + speech`,
    lines: [
      ['Vision', 'that reads sign language from hand points, live.'],
      ['Private', 'no video leaves the device.'],
    ],
  },
]

export function How() {
  return (
    <section id="how" data-explain="how" className="relative z-10 scroll-mt-10 py-[14svh]">
      <div className="page">
        <H2>How I build</H2>
        <div className="mt-16 grid gap-14 md:grid-cols-3 md:gap-10">
          {HOW.map((h, i) => (
            <div key={h.title}>
              <h3 data-type className="font-serif text-[clamp(1.9rem,2.6vw,2.6rem)] leading-[1.02]">
                {h.title}
              </h3>
              <pre data-block className="ascii mt-8 overflow-x-auto">
                {h.art}
              </pre>
              <div data-type className="mt-8 space-y-3 text-[14.5px] leading-relaxed text-ink/70">
                {h.lines.map(([b, t]) => (
                  <p key={b}>
                    <span className="font-medium text-ink">{b}</span> · {t}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- code and results
const REPOS = ['ragbench', 'odysseus-fixed', 'ai-platform', 'leakcheck']
const ROWS: [string, string][] = [
  ['self-checking RAG', '7 of 8 made-up answers caught'],
  ['ragbench', '54% answered, was 15.7%'],
  ['ISL Call', '79.3% on signers it never saw'],
  ['Odysseus', '6 issues, 2 high · leak fixed'],
  ['ML Sentinel', '16 live dashboard panels'],
  ['diagnosis paper', '1.02% calibration error'],
]
const W = [20, 31]
const row = (a: string, b: string) => `│ ${a.padEnd(W[0])} │ ${b.padEnd(W[1])} │`
const bar = (l: string, m: string, r: string) => `${l}${'─'.repeat(W[0] + 2)}${m}${'─'.repeat(W[1] + 2)}${r}`
const TABLE = [bar('┌', '┬', '┐'), row('SYSTEM', 'REAL RESULT'), bar('├', '┼', '┤'), ...ROWS.map(([a, b]) => row(a, b)), bar('└', '┴', '┘')].join('\n')

export function Code() {
  return (
    <section id="code" data-explain="code" className="relative z-10 scroll-mt-10 py-[14svh]">
      <div className="page grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <H2>Code</H2>
          <p data-type className="mt-5 max-w-[26rem] text-[16px] text-ink/60">Open on GitHub. Clone one and run it.</p>
          <div className="mt-10 flex flex-col items-start gap-2.5">
            {REPOS.map((r) => (
              <a key={r} data-block href={`${profile.github}/${r}`} target="_blank" rel="noreferrer" className="chip">
                <b>›</b> git clone github.com/Saagnik-Mondal/<span className="text-white">{r}</span>
              </a>
            ))}
          </div>
        </div>
        <div className="lg:col-span-7 lg:pt-6">
          <pre data-block className="ascii overflow-x-auto text-[11px] sm:text-[12.5px]">
            {TABLE}
          </pre>
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- papers
const SHORT = [
  'An AI that suggests a tropical disease from symptoms, and is honest about how sure it is.',
  'Does an extra double-check step make AI answers stick to their sources?',
]

export function Papers() {
  return (
    <section id="papers" data-explain="papers" className="relative z-10 scroll-mt-10 py-[14svh]">
      <div className="page">
        <H2>Papers</H2>
        <div className="mt-14 grid gap-12 md:grid-cols-2">
          {publications.map((p, i) => (
            <div key={p.title}>
              <p data-type className="font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
                {p.year} / {p.status} · {p.role}
              </p>
              <h3 data-type className="mt-4 font-serif text-[clamp(1.8rem,2.6vw,2.6rem)] leading-[1.04]">
                {p.title}
              </h3>
              <p data-type className="mt-4 max-w-[32rem] text-[15px] leading-relaxed text-ink/65">
                {SHORT[i]}
              </p>
              <p data-type className="mt-4 font-mono text-[11px] uppercase tracking-[0.1em] text-ink/50">
                {p.venue}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- write-ups
/** A topic tag; it opens that topic's page. */
export const Tag = ({ t, i }: { t: string; i: number }) => (
  <a
    href={topicHref(t)}
    className="relative z-[1] rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink transition-[filter] hover:brightness-90"
    style={{ background: PALETTE[i % PALETTE.length] }}
  >
    {t}
  </a>
)

/** One note in a list: date and kind, title, summary, topics. The whole card opens the note; the
 *  kind and the tags open their own lists, like content.software's journal. */
export function WriteupCard({ slug, i }: { slug: string; i: number }) {
  const w = writeup(slug)!
  return (
    <div className="group relative border-t border-ink/80 pt-5">
      <p data-type className="font-mono text-[11px] uppercase tracking-[0.12em] text-mute">
        {w.year} /{' '}
        <a href={catHref(w.cat)} className="relative z-[1] hover:text-ink">
          {w.kind}
        </a>
      </p>
      <h3 data-type className="mt-4 font-serif text-[clamp(1.7rem,2.4vw,2.4rem)] leading-[1.04]">
        <a href={href(w.slug)} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
          {w.title}
        </a>
      </h3>
      <p data-type className="mt-4 max-w-[30rem] text-[15px] leading-relaxed text-ink/65">
        {w.summary}
      </p>
      <div data-block className="mt-5 flex flex-wrap gap-1.5">
        {w.topics.map((t, k) => (
          <Tag key={t} t={t} i={i + k} />
        ))}
      </div>
    </div>
  )
}

export function Writeups() {
  return (
    <section id="writeups" className="relative z-10 scroll-mt-10 py-[14svh]">
      <div className="page">
        <div className="flex flex-wrap items-baseline justify-between gap-6">
          <H2>Write-ups</H2>
          <a data-type href="/notes/" className="font-mono text-[11px] uppercase tracking-[0.12em] text-mute hover:text-ink">
            All notes ({POSTS.length}) →
          </a>
        </div>
        <p data-type className="mt-5 max-w-[34rem] text-[16px] text-ink/60">
          Each project, explained properly in plain words: how it works, what I found, and what isn’t done yet. The ideas behind them have{' '}
          <a href={catHref('explainers')} className="underline decoration-1 underline-offset-4 hover:text-ink">
            explainers
          </a>{' '}
          of their own.
        </p>
        <div className="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {WRITEUPS.map((w, i) => (
            <div key={w.slug} data-explain={w.id}>
              <WriteupCard slug={w.slug} i={i} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- FAQs
// Written as I'd answer them myself: my own questions, answered in my own words.
const FAQS: [string, string][] = [
  [
    'What did I build?',
    'Five AI systems. A chatbot, built with my team, that checks every sentence of its answer against its sources. A fair test of four ways an AI can search. A video call that reads Indian Sign Language in the browser. A fix that stops a web page from tricking an AI assistant into leaking account keys. And a system that notices when a model gets worse and swaps in a better one.',
  ],
  [
    'Are my numbers real?',
    'Yes. Every number on this site comes from my projects’ own files and tests, and I measured the models on data they never trained on. Where a first score was too good to be true, I report the lower, honest one. Each write-up also says what I haven’t finished yet.',
  ],
  [
    'Where can you see my code?',
    'Yes, most of it. ragbench, odysseus-fixed, ai-platform (ML Sentinel) and leakcheck are open on my GitHub. ISL Call’s code is private for now. The self-checking chatbot is a team project we built together at JGEC.',
  ],
  ['What am I looking for?', 'I’m open to AI engineering internships and full-time roles from 2027.'],
  [
    'Where do I study?',
    'I’m doing a B.Tech in Computer Science and Engineering at Jalpaiguri Government Engineering College, class of 2027. I’m also in the AI & ML certification program at Vishlesan i-Hub, IIT Patna, with Masai.',
  ],
  [
    'How do the notes on my site work?',
    'Select any text and press Explain. I wrote every note myself, in advance, and each one links to a page that explains it properly. Nothing you select is sent anywhere.',
  ],
]

export function Faqs() {
  const [open, setOpen] = useState<number | null>(null)
  const list = useRef<HTMLDivElement>(null)
  // once the list is built and on screen, an agent boxes one question and opens it
  useEffect(() => {
    const el = list.current
    if (!el || !motionOK) return
    let done = false
    let t = 0
    const tryOpen = () => {
      if (done) return
      const items = [...el.querySelectorAll<HTMLElement>('[data-faq]')]
      const onScreen = (e: HTMLElement) => {
        const r = e.getBoundingClientRect()
        return r.top >= 60 && r.bottom <= innerHeight - 40
      }
      const seen = items.filter(onScreen)
      // wait until every question on screen has been typed in
      if (seen.length < 2 || seen.some((e) => !e.querySelector('[data-built]'))) return
      done = true
      const pickI = 1 + Math.floor(Math.random() * (seen.length - 1))
      const target = seen[pickI]
      boxAndDo(target.querySelector('button')!, () => setOpen(items.indexOf(target)), 'faq agent')
    }
    const check = () => {
      clearTimeout(t)
      t = window.setTimeout(tryOpen, 900)
    }
    addEventListener('scroll', check, { passive: true })
    document.addEventListener('build:done', check)
    return () => {
      done = true
      clearTimeout(t)
      removeEventListener('scroll', check)
      document.removeEventListener('build:done', check)
    }
  }, [])

  return (
    <section id="faqs" data-explain="faq" className="relative z-10 scroll-mt-10 py-[14svh]">
      <div className="page grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <H2>FAQs</H2>
          <p data-type className="mt-5 max-w-[22rem] text-[16px] text-ink/60">
            Short answers, in my own words. The write-ups go further on each project.
          </p>
        </div>
        <div ref={list} className="lg:col-span-8">
          {FAQS.map(([q, a], i) => (
            <div key={q} data-faq className="border-t border-ink/80">
              <button
                data-type
                type="button"
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-baseline justify-between gap-6 py-5 text-left font-serif text-[clamp(1.5rem,2.2vw,2.1rem)] leading-[1.1]"
              >
                <span>{q}</span>
                <span aria-hidden className="font-mono text-[15px] text-mute">
                  {open === i ? '−' : '+'}
                </span>
              </button>
              <div className={`grid transition-[grid-template-rows] duration-500 ease-out ${open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <p className="max-w-[40rem] overflow-hidden text-[15.5px] leading-relaxed text-ink/70">
                  <span className="block pb-6">{a}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- contact and footer
export function Contact() {
  return (
    <section id="contact" data-explain="contact" className="relative z-10 scroll-mt-10 pb-[10svh] pt-[16svh]">
      <div className="page">
        <p data-type className="max-w-[60rem] font-serif text-[clamp(3rem,7.5vw,8rem)] leading-[0.98] tracking-[-0.02em]">
          Let’s build the <span data-mark style={{ '--hl': PALETTE[4] } as CSSProperties}>next one</span>.
        </p>
        <p data-type className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
          {profile.status}
        </p>
        <div className="mt-10 flex flex-wrap gap-2.5">
          <span data-block className="inline-flex">
            <EmailChip label={profile.email} />
          </span>
          <a data-block href={profile.github} target="_blank" rel="noreferrer" className="chip">
            <b>›</b> github
          </a>
          <a data-block href={profile.linkedin} target="_blank" rel="noreferrer" className="chip">
            <b>›</b> linkedin
          </a>
        </div>
        <div data-type className="mt-20 grid gap-3 border-t border-line pt-6 font-mono text-[11px] uppercase tracking-[0.1em] text-ink/55 sm:grid-cols-2">
          {education.map((e) => (
            <p key={e.title}>
              {e.title} · {e.org.split(' · ')[0]} · {e.period}
            </p>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="relative z-10 overflow-hidden">
      <div className="page flex flex-wrap justify-between gap-4 pb-8 pt-4 font-mono text-[11px] uppercase tracking-[0.1em] text-mute">
        <span>© 2026 {profile.name}</span>
        <span className="flex gap-6">
          <a href="/llms.txt" className="hover:text-ink">
            llms.txt
          </a>
          <a href="/cv.json" className="inline-flex items-center gap-1 hover:text-ink">
            cv.json <ArrowUpRight />
          </a>
        </span>
      </div>
    </footer>
  )
}
