import { useState, type FormEvent } from 'react'
import { profile } from '../data/portfolio'
import { ArrowUpRight, GitHubIcon, LinkedInIcon, Reveal } from './ui'

/** Web3Forms access key (a public form key, safe in client code).
 *  Set VITE_WEB3FORMS_KEY in .env to override. */
const ACCESS_KEY =
  (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined) ?? 'ca0df92f-2861-4b60-bdfa-b83e7b897756'

type Status = 'idle' | 'sending' | 'sent' | 'error'

function MessageForm() {
  const [status, setStatus] = useState<Status>('idle')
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
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
      })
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
      <div className="card flex flex-col items-start gap-3 p-7">
        <span className="rounded-full bg-live/10 px-2.5 py-1 font-mono text-[11px] text-live">Sent</span>
        <p className="text-lg font-medium">Thanks, your message is on its way. I'll reply by email.</p>
        <button onClick={() => setStatus('idle')} className="text-sm text-muted underline underline-offset-4 hover:text-ink">
          Send another
        </button>
      </div>
    )

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-6 sm:p-7">
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Name</span>
          <input name="name" required autoComplete="name" className="field" placeholder="Your name" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Email</span>
          <input name="email" type="email" required autoComplete="email" className="field" placeholder="you@company.com" />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Message</span>
        <textarea name="message" required rows={5} className="field resize-y" placeholder="A role, a project, or a question" />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-faint">Goes straight to my inbox.</p>
        <button type="submit" disabled={status === 'sending'} className="btn-primary disabled:opacity-60">
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
      </div>
      {status === 'error' && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </form>
  )
}

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <section id="contact" className="border-t border-line">
      <div className="page grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <Reveal>
          <span className="eyebrow">05 / Contact</span>
          <h2 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tightest sm:text-5xl">
            Hiring for 2027?{' '}
            <span className="font-serif font-normal italic tracking-normal text-accent">Let's talk.</span>
          </h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted">
            I'm looking for AI/ML, data and applied-science internships and graduate roles, remote or on-site in India.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            <button
              onClick={copy}
              className="group flex w-fit items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-left transition-colors hover:border-ink/25"
            >
              <span className="font-mono text-sm">{profile.email}</span>
              <span className="font-mono text-[11px] text-faint group-hover:text-muted">{copied ? 'Copied ✓' : 'Copy'}</span>
            </button>
            <div className="flex flex-wrap gap-3">
              <a href={profile.linkedin} target="_blank" rel="noreferrer" className="btn-ghost">
                <LinkedInIcon /> LinkedIn <ArrowUpRight />
              </a>
              <a href={profile.github} target="_blank" rel="noreferrer" className="btn-ghost">
                <GitHubIcon /> GitHub <ArrowUpRight />
              </a>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <MessageForm />
        </Reveal>
      </div>
    </section>
  )
}
