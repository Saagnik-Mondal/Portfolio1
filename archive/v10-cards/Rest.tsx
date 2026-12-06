import { useEffect, useState, type FormEvent } from 'react'
import { Knight } from '../ui/Knight'
import { education, experience, moreWork, navLinks, profile, systems, toolkit } from '../data/portfolio'
import { sources } from '../data/sources'
import { ArrowRight, ArrowUpRight, Card, Cite, More, Section, copyText } from '../ui/kit'

export function Built() {
  return (
    <Section
      id="built"
      n="03"
      label="Also built · the pawns"
      glyph="♙"
      title="Small pieces. Same rules."
      note="Smaller systems, held to the same standard: honest tests and real numbers."
    >
      {systems.map((p, i) => (
        <Card key={p.title}>
          <p className="label">{p.kind}</p>
          <h3 className="mt-3 text-[1.6rem] font-medium leading-tight tracking-[-0.03em]">{p.title}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-ink/75">{p.summary}</p>
          {p.metrics.length > 0 && (
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5">
              {p.metrics.map((m, k) => (
                <div key={m.label}>
                  <dd className="text-[1.7rem] font-medium leading-none tracking-[-0.04em]">
                    {m.value}
                    <Cite k={`sys${i}:${k}`} />
                  </dd>
                  <dt className="mt-1.5 text-[12.5px] leading-snug text-ink/65">{m.label}</dt>
                </div>
              ))}
            </dl>
          )}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-mute">
            <span>{p.tech.join(' · ')}</span>
            {p.link && (
              <a href={p.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-ink hover:text-signal">
                code <ArrowUpRight />
              </a>
            )}
          </div>
        </Card>
      ))}
      <Card>
        <p className="label">And {moreWork.length} more</p>
        <ul className="mt-4 border-t border-line">
          {moreWork.map((w) => (
            <li key={w.title} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
              <span className="text-[15px] font-medium">
                {w.link ? (
                  <a href={w.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-signal">
                    {w.title} <ArrowUpRight />
                  </a>
                ) : (
                  w.title
                )}
              </span>
              <span className="font-mono text-[11px] text-mute">{w.tag}</span>
            </li>
          ))}
        </ul>
      </Card>
    </Section>
  )
}

export function Experience() {
  return (
    <Section id="experience" n="04" label="Experience" title="The game so far." note="Where I have worked and studied.">
      <Card>
        <ol>
          {experience.map((e, i) => (
            <li key={e.role} className={i ? 'mt-6 border-t border-line pt-6' : ''}>
              <p className="font-mono text-[11.5px] text-mute">{e.period}</p>
              <h3 className="mt-2 text-[1.3rem] font-medium leading-tight tracking-[-0.02em]">{e.role}</h3>
              <p className="mt-1 text-[14px] text-ink/60">{e.org}</p>
              <More label="What I did">
                <ul className="space-y-2">
                  {e.points.map((pt) => (
                    <li key={pt} className="text-[14.5px] leading-relaxed text-ink/80">
                      {pt}
                    </li>
                  ))}
                </ul>
              </More>
            </li>
          ))}
        </ol>
      </Card>
      <Card>
        <p className="label">Education</p>
        {education.map((ed) => (
          <div key={ed.title} className="mt-4 border-t border-line pt-4">
            <p className="font-mono text-[11.5px] text-mute">{ed.period}</p>
            <h3 className="mt-1.5 text-[1.1rem] font-medium leading-snug tracking-[-0.02em]">{ed.title}</h3>
            <p className="mt-1 text-[14px] leading-snug text-ink/65">{ed.org}</p>
          </div>
        ))}
        <More label="Toolkit">
          <dl id="toolkit">
            {toolkit.map((g) => (
              <div key={g.group} className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-line py-2.5">
                <dt className="font-mono text-[11px] text-mute">{g.group}</dt>
                <dd className="text-[14px] leading-relaxed">{g.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </More>
      </Card>
    </Section>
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
    <Section
      id="references"
      n="05"
      label="References"
      title="Every number, and where it comes from."
      note="Each [n] on this page points here. Nothing is rounded up, and every result is on data the model did not train on."
    >
      <Card wide>
        <details className="group" open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
          <summary className="flex cursor-pointer list-none items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-ink/70 hover:text-ink [&::-webkit-details-marker]:hidden">
            All {sources.length} sources
            <span className="text-[15px] leading-none text-signal transition-transform duration-300 group-open:rotate-45" aria-hidden>
              +
            </span>
          </summary>
          <ol className="pt-4">
            {sources.map((s) => (
              <li key={s.n} id={`ref-${s.n}`} className="grid scroll-mt-28 grid-cols-[2.4rem_1fr] gap-2 py-1.5 text-[13px] leading-snug target:bg-signal/10">
                <span className="font-mono text-[11.5px] text-signal">[{s.n}]</span>
                <span>
                  <span className="font-medium">{s.value}</span> <span className="text-ink/75">{s.claim}.</span>{' '}
                  <span className="font-mono text-[10.5px] text-mute">{s.from}</span>
                </span>
              </li>
            ))}
          </ol>
        </details>
      </Card>
    </Section>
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
    <Section
      id="contact"
      n="06"
      label="Contact · the king"
      glyph="♔"
      title="Your move."
      note="I'm looking for AI/ML, data and applied-science internships and graduate roles from 2027, remote or on-site in India."
    >
      <Card>
        <button onClick={copy} className="group block text-left">
          <span className="label">{copied ? 'Copied to clipboard' : 'Email · click to copy'}</span>
          <span className="mt-2 block text-[clamp(1.2rem,2vw,1.6rem)] font-medium tracking-[-0.03em] underline decoration-ink/20 decoration-1 underline-offset-[6px] group-hover:decoration-signal">
            {profile.email}
          </span>
        </button>
        <div className="mt-6 flex flex-wrap gap-2">
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="btn">
            LinkedIn <ArrowUpRight />
          </a>
          <a href={profile.github} target="_blank" rel="noreferrer" className="btn">
            GitHub <ArrowUpRight />
          </a>
        </div>
      </Card>
      <Card>
        <p className="label mb-5">Or send a message</p>
        <MessageForm />
      </Card>
    </Section>
  )
}

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-line bg-paper">
      <div className="page py-10">
      <div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <p className="flex items-center gap-2.5 text-[14px] font-medium">
            <Knight className="h-[18px] w-[15px] text-signal" />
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
