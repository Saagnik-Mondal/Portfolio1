// A note's page (/notes/<slug>/): a project write-up or an explainer, like content.software's
// journal entries. Date and category, a big title, topic tags (each opens that topic), the
// explanation with ASCII tables, what isn't done yet, what to read next and two related notes.
// Select any text for a note here too.
import { useEffect, useRef } from 'react'
import { POSTS, catHref, href, topicHref, type Writeup } from '../data/writeups'
import { PALETTE } from '../ui/build'
import { WriteupCard } from '../sections/Rest'

export default function Article({ w }: { w: Writeup }) {
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    document.title = `${w.title} · Saagnik Mondal`
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [w])

  const next = w.next.map((s) => POSTS.find((x) => x.slug === s)!).filter(Boolean)
  // read next: other notes that share a topic, most shared first
  const shared = (x: Writeup) => x.topics.filter((t) => w.topics.includes(t)).length
  const related = POSTS.filter((x) => x.slug !== w.slug && shared(x) > 0)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, 6)
  const see = w.see ?? (w.id ? `/#card-${w.id}` : undefined)
  return (
    <main className="relative z-10" data-explain={w.id ?? 'notes'}>
      <div ref={bar} className="read-bar" style={{ transform: 'scaleX(0)' }} aria-hidden />
      <article className="page pb-24 pt-32 md:pt-40">
        <div className="max-w-[46rem] lg:ml-[16%]">
          <p className="flex flex-wrap gap-x-[0.6em] font-mono text-[12px] uppercase tracking-[0.12em] text-mute">
            <span>{w.year}</span>
            <span>/</span>
            <a href={catHref(w.cat)} className="hover:text-ink">
              {w.kind}
            </a>
          </p>
          <h1 className="mt-8 font-serif text-[clamp(2.9rem,6vw,5.6rem)] leading-[0.98] tracking-[-0.015em]">{w.title}</h1>
          <div className="mt-6 flex flex-wrap gap-1.5">
            {w.topics.map((t, i) => (
              <a key={t} href={topicHref(t)} className="rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] hover:brightness-90" style={{ background: PALETTE[i % PALETTE.length] }}>
                {t}
              </a>
            ))}
          </div>
          <p className="mt-10 text-[clamp(1.15rem,1.5vw,1.35rem)] leading-[1.45] tracking-[-0.01em]">{w.summary}</p>

          <div className="mt-6 space-y-12">
            {w.body.map((b, i) => (
              <div key={i}>
                {b.h && <h2 className="mt-14 font-serif text-[clamp(1.8rem,2.6vw,2.4rem)] leading-[1.08]">{b.h}</h2>}
                {b.p?.map((p) => (
                  <p key={p} className="mt-5 text-[16.5px] leading-[1.65] text-ink/80">
                    {p}
                  </p>
                ))}
                {b.table && <pre className="ascii mt-7 overflow-x-auto text-[11.5px] sm:text-[12.5px]">{b.table}</pre>}
                {b.list && (
                  <ul className="mt-5 space-y-2 text-[16px] leading-relaxed text-ink/80">
                    {b.list.map((l) => (
                      <li key={l} className="flex gap-3">
                        <span className="text-mute">·</span>
                        {l}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          {w.notDone && (
            <div className="mt-16">
              <h2 className="font-serif text-[clamp(1.8rem,2.6vw,2.4rem)] leading-[1.08]">{w.cat === 'explainers' ? 'What it doesn’t solve' : 'What isn’t done yet'}</h2>
              <ul className="mt-5 space-y-2 text-[16px] leading-relaxed text-ink/80">
                {w.notDone.map((l) => (
                  <li key={l} className="flex gap-3">
                    <span className="text-mute">·</span>
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-12 flex flex-wrap gap-2.5">
            {w.code && (
              <a href={w.code} target="_blank" rel="noreferrer" className="chip">
                <b>›</b> git clone {w.code.replace('https://', '')}
              </a>
            )}
            {see && (
              <a href={see} className="chip">
                <b>›</b> see it working
              </a>
            )}
          </div>

          <div className="mt-16 border-t border-ink/80 pt-6">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-mute">Read next</h2>
            <ul className="mt-4 space-y-2 font-serif text-[1.35rem] leading-snug">
              {related.map((x) => (
                <li key={x.slug}>
                  <a href={href(x.slug)} className="hover:underline hover:decoration-1 hover:underline-offset-4">
                    {x.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-24">
          <div className="flex items-baseline justify-between gap-6">
            <h2 className="font-serif text-[clamp(2.4rem,5vw,4.6rem)] leading-none">Read more</h2>
            <a href="/notes/" className="font-mono text-[11px] uppercase tracking-[0.12em] text-mute hover:text-ink">
              All notes ({POSTS.length})
            </a>
          </div>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            {next.map((x, i) => (
              <WriteupCard key={x.slug} slug={x.slug} i={i + 1} />
            ))}
          </div>
        </div>
      </article>
    </main>
  )
}
