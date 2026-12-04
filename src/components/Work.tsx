import { moreWork, projects, profile, type Project } from '../data/portfolio'
import { ArrowUpRight, Reveal, Section } from './ui'

function ProjectLink({ p }: { p: Project }) {
  if (p.link)
    return (
      <a
        href={p.link}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 text-sm font-medium text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-accent"
      >
        View code <ArrowUpRight />
      </a>
    )
  return <span className="text-sm text-faint">{p.note}</span>
}

function Featured({ p }: { p: Project }) {
  return (
    <article className="card group flex h-full flex-col p-6 transition-shadow hover:shadow-[0_8px_40px_-12px_rgb(0_0_0/0.15)] sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs text-accent">{p.kind}</span>
        <span className="font-mono text-xs text-faint">{p.year}</span>
      </div>
      <h3 className="mt-4 text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{p.title}</h3>
      <p className="mt-3 leading-relaxed text-muted">{p.summary}</p>

      <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6">
        {p.metrics.map((m) => (
          <div key={m.label}>
            <dd className="text-2xl font-semibold tracking-tight">{m.value}</dd>
            <dt className="mt-1 text-[13px] leading-snug text-muted">{m.label}</dt>
          </div>
        ))}
      </dl>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-8">
        <div className="flex flex-wrap gap-1.5">
          {p.tech.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
        <ProjectLink p={p} />
      </div>
    </article>
  )
}

function Card({ p }: { p: Project }) {
  return (
    <article className="card flex h-full flex-col p-6 transition-colors hover:border-ink/20">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs text-accent">{p.kind}</span>
        <span className="font-mono text-xs text-faint">{p.year}</span>
      </div>
      <h3 className="mt-3 text-lg font-semibold tracking-tight">{p.title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.summary}</p>

      {p.metrics.length > 0 && (
        <dl className="mt-5 space-y-3 border-t border-line pt-5">
          {p.metrics.map((m) => (
            <div key={m.label} className="flex items-baseline gap-3">
              <dd className="shrink-0 text-lg font-semibold tracking-tight">{m.value}</dd>
              <dt className="text-[13px] leading-snug text-muted">{m.label}</dt>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
        <div className="flex flex-wrap gap-1.5">
          {p.tech.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
        <ProjectLink p={p} />
      </div>
    </article>
  )
}

export default function Work() {
  const featured = projects.filter((p) => p.featured)
  const rest = projects.filter((p) => !p.featured)

  return (
    <Section
      id="work"
      index="01"
      title="Selected work"
      intro="Projects built on real data, with the numbers to back them."
    >
      <div className="grid gap-5 lg:grid-cols-2">
        {featured.map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.06}>
            <Featured p={p} />
          </Reveal>
        ))}
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 3) * 0.06}>
            <Card p={p} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-16">
        <h3 className="eyebrow mb-4">More projects</h3>
        <ul className="divide-y divide-line border-y border-line">
          {moreWork.map((w) => (
            <li key={w.title} className="grid gap-1 py-4 sm:grid-cols-[16rem_1fr_auto] sm:items-baseline sm:gap-6">
              <span className="font-medium">
                {w.link ? (
                  <a href={w.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-accent">
                    {w.title} <ArrowUpRight />
                  </a>
                ) : (
                  w.title
                )}
              </span>
              <span className="text-[15px] text-muted">{w.text}</span>
              <span className="font-mono text-xs text-faint">{w.tag}</span>
            </li>
          ))}
        </ul>
        <a
          href={profile.github}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"
        >
          Everything else is on GitHub <ArrowUpRight />
        </a>
      </Reveal>
    </Section>
  )
}
