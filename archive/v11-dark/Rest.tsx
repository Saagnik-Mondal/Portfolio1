import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Mark } from '../ui/Mark'
import { education, experience, moreWork, navLinks, profile, systems, toolkit } from '../data/portfolio'
import { sources } from '../data/sources'
import { ActTitle } from '../ui/act'
import { ArrowRight, ArrowUpRight, Cite, Reveal, Rise, copyText } from '../ui/kit'

// Act III: everything else, set as a film's end credits: what on the left, who or where on
// the right, centred on one line.

function Group({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <div id={id} className="scroll-mt-24 pt-24 first:pt-0">
      <Reveal>
        <p className="text-center font-mono text-[11px] uppercase tracking-[0.34em] text-amber">{title}</p>
      </Reveal>
      <div className="mt-10 space-y-9">{children}</div>
    </div>
  )
}

function Row({ left, children }: { left: ReactNode; children: ReactNode }) {
  return (
    <Reveal className="grid gap-1.5 text-center sm:grid-cols-2 sm:gap-12 sm:text-left">
      <p className="font-mono text-[11px] uppercase leading-relaxed tracking-[0.16em] text-mute sm:pt-2 sm:text-right">{left}</p>
      <div>{children}</div>
    </Reveal>
  )
}

const Name = ({ children }: { children: ReactNode }) => (
  <p className="font-serif text-[clamp(1.5rem,2.3vw,2.1rem)] leading-[1.1] tracking-[-0.01em]">{children}</p>
)
const Detail = ({ children }: { children: ReactNode }) => <p className="mt-1.5 text-[14px] leading-relaxed text-ink/60">{children}</p>

export function Credits() {
  return (
    <section id="experience" className="relative z-10 scroll-mt-0">
      <ActTitle act="Act III · Credits" title="The credits." note="Where I have worked and studied, the other things I have built, and the tools I use." />
      <div className="mx-auto max-w-[64rem] px-5 pb-[14svh] sm:px-10">
        <Group title="Experience">
          {experience.map((e) => (
            <Row key={e.role} left={e.period}>
              <Name>{e.role}</Name>
              <Detail>{e.org}</Detail>
              {e.points.map((pt) => (
                <Detail key={pt}>{pt}</Detail>
              ))}
            </Row>
          ))}
        </Group>

        <Group title="Education">
          {education.map((ed) => (
            <Row key={ed.title} left={ed.period}>
              <Name>{ed.title}</Name>
              <Detail>{ed.org}</Detail>
            </Row>
          ))}
        </Group>

        <Group title="Also built" id="built">
          {systems.map((p, i) => (
            <Row key={p.title} left={p.kind}>
              <Name>
                {p.link ? (
                  <a href={p.link} target="_blank" rel="noreferrer" className="inline-flex items-baseline gap-2 hover:text-amber">
                    {p.title} <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  p.title
                )}
              </Name>
              <Detail>{p.summary}</Detail>
              {p.metrics.map((m, k) => (
                <p key={m.label} className="mt-2 text-[14px] leading-snug">
                  <span className="font-medium text-amber">
                    {m.value}
                    <Cite k={`sys${i}:${k}`} />
                  </span>{' '}
                  <span className="text-ink/60">{m.label}</span>
                </p>
              ))}
              <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-mute">{p.tech.join(' · ')}</p>
            </Row>
          ))}
        </Group>

        <Group title="And more">
          {moreWork.map((w) => (
            <Row key={w.title} left={w.tag}>
              <Name>
                {w.link ? (
                  <a href={w.link} target="_blank" rel="noreferrer" className="inline-flex items-baseline gap-2 hover:text-amber">
                    {w.title} <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  w.title
                )}
              </Name>
              <Detail>{w.text}</Detail>
            </Row>
          ))}
        </Group>

        <Group title="Toolkit" id="toolkit">
          {toolkit.map((g) => (
            <Row key={g.group} left={g.group}>
              <p className="text-[16px] leading-relaxed text-ink/85">{g.items.join(' · ')}</p>
            </Row>
          ))}
        </Group>
      </div>
    </section>
  )
}

/** Every claim on the page, in one list, like the references of a paper. Folded until needed. */
export function References() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => location.hash.startsWith('#ref-') && setOpen(true)
    on()
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return (
    <section id="references" className="relative z-10 scroll-mt-20 border-t border-line">
      <div className="mx-auto max-w-[64rem] px-5 py-[10svh] sm:px-10">
        <details className="group" open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
          <summary className="flex cursor-pointer list-none flex-col items-center gap-3 text-center [&::-webkit-details-marker]:hidden">
            <span className="font-mono text-[11px] uppercase tracking-[0.34em] text-amber">Sources</span>
            <span className="font-serif text-[clamp(1.6rem,2.6vw,2.4rem)] leading-tight">Every number, and where it comes from.</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-mute group-hover:text-ink">
              {open ? 'Hide' : 'Show'} all {sources.length} <span className="inline-block text-amber transition-transform duration-300 group-open:rotate-45">+</span>
            </span>
          </summary>
          <ol className="mx-auto mt-10 max-w-[48rem] columns-1 gap-10 md:columns-2">
            {sources.map((s) => (
              <li key={s.n} id={`ref-${s.n}`} className="mb-2 grid break-inside-avoid scroll-mt-28 grid-cols-[2.4rem_1fr] gap-2 text-[13px] leading-snug target:bg-signal/10">
                <span className="font-mono text-[11.5px] text-amber">[{s.n}]</span>
                <span>
                  <span className="font-medium">{s.value}</span> <span className="text-ink/70">{s.claim}.</span>{' '}
                  <span className="font-mono text-[10.5px] text-mute">{s.from}</span>
                </span>
              </li>
            ))}
          </ol>
        </details>
      </div>
    </section>
  )
}

/** Web3Forms access key (a public form key, safe in client code). */
const ACCESS_KEY =
  (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined) ?? 'ca0df92f-2861-4b60-bdfa-b83e7b897756'

function MessageForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [error, setError] = useState('')

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    data.append('access_key', ACCESS_KEY)
    data.append('subject', `Portfolio message from ${data.get('name') || 'a visitor'}`)
    data.append('from_name', 'saagnik-mondal.me')
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: data })
      const json = await res.json()
      if (json.success) {
        setStatus('sent')
        form.reset()
      } else {
        setStatus('error')
        setError(json.message || 'Could not send. Please try again.')
      }
    } catch {
      setStatus('error')
      setError('Network error. Please try again, or email me directly.')
    }
  }

  if (status === 'sent')
    return (
      <div>
        <p className="text-[1.8rem] font-medium tracking-[-0.03em]">Sent. Thank you.</p>
        <p className="mt-2 text-[15px] text-ink/70">I'll reply by email.</p>
        <button onClick={() => setStatus('idle')} className="ulink mt-5 text-[14px]">
          Send another
        </button>
      </div>
    )

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="label">Name</span>
          <input name="name" required autoComplete="name" className="field" />
        </label>
        <label className="block">
          <span className="label">Email</span>
          <input name="email" type="email" required autoComplete="email" className="field" />
        </label>
      </div>
      <label className="block">
        <span className="label">Message</span>
        <textarea name="message" required rows={4} className="field resize-y" placeholder="A role, a project, or a question" />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <span className="text-[13px] text-mute">Goes straight to my inbox.</span>
        <button type="submit" disabled={status === 'sending'} className="btn-solid disabled:opacity-60">
          {status === 'sending' ? 'Sending…' : 'Send message'} <ArrowRight />
        </button>
      </div>
      {status === 'error' && (
        <p role="alert" className="text-[14px] text-signal">
          {error}
        </p>
      )}
    </form>
  )
}

export function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    if (await copyText(profile.email)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } else window.location.href = `mailto:${profile.email}`
  }
  return (
    <section id="contact" className="relative z-10 scroll-mt-0 border-t border-line py-[16svh]">
      <div className="page text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.34em] text-amber">After the credits</p>
        <Rise text="Let's make the next one." className="mx-auto mt-10 max-w-[13ch] font-serif text-[clamp(3.4rem,9vw,10rem)] leading-[0.9] tracking-[-0.02em]" />
        <Reveal delay={0.3}>
          <p className="mx-auto mt-9 max-w-[36rem] text-[16px] leading-relaxed text-ink/65">
            I'm looking for AI/ML, data and applied-science internships and graduate roles from 2027, remote or on-site in India.
          </p>
          <button onClick={copy} className="group mt-12 inline-block">
            <span className="block font-serif text-[clamp(1.5rem,3.4vw,3.2rem)] italic text-[#FFB27A] underline decoration-[#FFB27A]/30 decoration-1 underline-offset-[10px] transition-colors group-hover:decoration-amber">
              {profile.email}
            </span>
            <span className="mt-4 block font-mono text-[10.5px] uppercase tracking-[0.16em] text-mute">{copied ? 'Copied to clipboard' : 'Click to copy'}</span>
          </button>
          <div className="mt-9 flex justify-center gap-2">
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="btn">
              LinkedIn <ArrowUpRight />
            </a>
            <a href={profile.github} target="_blank" rel="noreferrer" className="btn">
              GitHub <ArrowUpRight />
            </a>
          </div>
        </Reveal>
      </div>
      <div className="mx-auto mt-[12svh] max-w-[44rem] px-5 sm:px-10">
        <p className="mb-8 text-center font-mono text-[11px] uppercase tracking-[0.34em] text-amber">Or send a message</p>
        <MessageForm />
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-line bg-paper">
      <div className="page py-10">
      <div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <p className="flex items-center gap-2.5 text-[14px] font-medium">
            <Mark bold className="h-[22px] text-amber" />
            {profile.name}
          </p>
          <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-mute">
            This page is grounded: every number cites its source in the references above. For AI agents, a summary is at{' '}
            <a href="/llms.txt" className="ulink text-ink">
              /llms.txt
            </a>{' '}
            and a CV at{' '}
            <a href="/cv.json" className="ulink text-ink">
              /cv.json
            </a>
            .
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-[13.5px]" aria-label="Footer">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="text-ink/70 hover:text-ink">
              {l.label}
            </a>
          ))}
          <a href={profile.github} target="_blank" rel="noreferrer" className="text-ink/70 hover:text-ink">
            GitHub
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="text-ink/70 hover:text-ink">
            LinkedIn
          </a>
        </nav>
      </div>
      <p className="mt-10 font-mono text-[11px] text-mute">© {new Date().getFullYear()} {profile.name}</p>
      </div>
    </footer>
  )
}
