import { education, experience, publications, toolkit } from '../data/portfolio'
import { Reveal, Section } from './ui'

export function Research() {
  return (
    <Section id="research" index="02" title="Research" intro="One paper accepted, one submitted.">
      <div className="grid gap-5 md:grid-cols-2">
        {publications.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.06}>
            <article className="card flex h-full flex-col p-6 sm:p-7">
              <span
                className={`w-fit rounded-full px-2.5 py-1 font-mono text-[11px] ${
                  p.status === 'Accepted' ? 'bg-live/10 text-live' : 'bg-accent-soft text-accent'
                }`}
              >
                {p.status}
              </span>
              <h3 className="mt-4 text-lg font-semibold leading-snug tracking-tight">{p.title}</h3>
              <p className="mt-auto pt-5 text-sm text-muted">
                {p.authors} <span className="text-faint">·</span> <span className="italic">{p.venue}</span>
              </p>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

export function Experience() {
  return (
    <Section id="experience" index="03" title="Experience & education">
      <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <Reveal>
          <ol className="relative space-y-10 border-l border-line pl-6">
            {experience.map((e) => (
              <li key={e.role} className="relative">
                <span className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-bg bg-accent" />
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="text-lg font-semibold tracking-tight">{e.role}</h3>
                  <span className="font-mono text-xs text-faint">{e.period}</span>
                </div>
                <p className="text-sm text-muted">{e.org}</p>
                <ul className="mt-3 space-y-2">
                  {e.points.map((pt) => (
                    <li key={pt} className="text-[15px] leading-relaxed text-muted">
                      {pt}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="space-y-4">
            {education.map((ed) => (
              <div key={ed.title} className="card p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-semibold tracking-tight">{ed.title}</h3>
                  <span className="shrink-0 font-mono text-xs text-faint">{ed.period}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{ed.org}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

export function Toolkit() {
  return (
    <Section id="toolkit" index="04" title="Toolkit">
      <Reveal>
        <div className="divide-y divide-line border-y border-line">
          {toolkit.map((g) => (
            <div key={g.group} className="grid gap-3 py-5 sm:grid-cols-[12rem_1fr] sm:items-center">
              <span className="text-sm font-medium">{g.group}</span>
              <div className="flex flex-wrap gap-2">
                {g.items.map((it) => (
                  <span key={it} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-muted">
                    {it}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  )
}
