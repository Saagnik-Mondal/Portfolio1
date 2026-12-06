// The rest of the page, kept short: how I build (three ASCII diagrams), the code and its real
// results, the papers, and contact. The footer is the signature, large.
import type { ReactNode } from 'react'
import { education, profile, publications } from '../data/portfolio'
import { ArrowUpRight } from '../ui/kit'
import { EmailChip } from './Hero'

const H2 = ({ children }: { children: ReactNode }) => (
  <h2 data-drop className="font-serif text-[clamp(3rem,7vw,7.5rem)] leading-none tracking-[-0.02em]">{children}</h2>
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
    <section id="how" data-swarm className="relative z-10 scroll-mt-10 py-[14svh]">
      <div className="page">
        <H2>How I build</H2>
        <div className="mt-16 grid gap-14 md:grid-cols-3 md:gap-10">
          {HOW.map((h, i) => (
            <div key={h.title}>
              <h3 data-drop className="font-serif text-[clamp(1.9rem,2.6vw,2.6rem)] leading-[1.02]">
                <span data-mark>{h.title}</span>
              </h3>
              <pre data-drop className="ascii mt-8 overflow-x-auto">{h.art}</pre>
              <div data-drop className="mt-8 space-y-3 text-[14.5px] leading-relaxed text-ink/70">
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
    <section id="code" data-swarm className="relative z-10 scroll-mt-10 py-[14svh]">
      <div className="page grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <H2>Code</H2>
          <p data-drop className="mt-5 max-w-[26rem] text-[16px] text-ink/60">Open on GitHub. Clone one and run it.</p>
          <div className="mt-10 flex flex-col items-start gap-2.5">
            {REPOS.map((r) => (
              <a key={r} data-drop href={`${profile.github}/${r}`} target="_blank" rel="noreferrer" className="chip">
                <b>›</b> git clone github.com/Saagnik-Mondal/<span className="text-white">{r}</span>
              </a>
            ))}
          </div>
        </div>
        <div className="lg:col-span-7 lg:pt-6">
          <pre data-drop className="ascii overflow-x-auto text-[11px] sm:text-[12.5px]">{TABLE}</pre>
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
    <section id="papers" data-swarm className="relative z-10 scroll-mt-10 py-[14svh]">
      <div className="page">
        <H2>Papers</H2>
        <div className="mt-14 grid gap-12 md:grid-cols-2">
          {publications.map((p, i) => (
            <div key={p.title}>
              <p data-drop className="font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
                {p.year} / {p.status} · {p.role}
              </p>
              <h3 data-drop className="mt-4 font-serif text-[clamp(1.8rem,2.6vw,2.6rem)] leading-[1.04]">{p.title}</h3>
              <p data-drop className="mt-4 max-w-[32rem] text-[15px] leading-relaxed text-ink/65">{SHORT[i]}</p>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.1em] text-ink/50">{p.venue}</p>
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
    <section id="contact" data-swarm className="relative z-10 scroll-mt-10 pb-[10svh] pt-[16svh]">
      <div className="page">
        <p data-drop className="max-w-[60rem] font-serif text-[clamp(3rem,7.5vw,8rem)] leading-[0.98] tracking-[-0.02em]">
          Let’s build the <span data-mark>next one</span>.
        </p>
        <p data-drop className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-mute">{profile.status}</p>
        <div data-drop className="mt-10 flex flex-wrap gap-2.5">
          <EmailChip label={profile.email} />
          <a href={profile.github} target="_blank" rel="noreferrer" className="chip">
            <b>›</b> github
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="chip">
            <b>›</b> linkedin
          </a>
        </div>
        <div data-drop className="mt-20 grid gap-3 border-t border-line pt-6 font-mono text-[11px] uppercase tracking-[0.1em] text-ink/55 sm:grid-cols-2">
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
