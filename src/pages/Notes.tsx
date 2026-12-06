// The list of notes (/notes/), and the same list for one category (/notes/category/<slug>/) or one
// topic (/notes/topic/<slug>/), like content.software's journal: a big title, a line about it, the
// categories and topics with their counts, then every entry.
import { useEffect, type ReactNode } from 'react'
import { CATEGORIES, POSTS, TOPICS, catHref, type Writeup } from '../data/writeups'
import { WriteupCard } from '../sections/Rest'

export type Filter = { by: 'all' } | { by: 'category'; slug: string } | { by: 'topic'; slug: string }

export function filterInfo(f: Filter) {
  if (f.by === 'category') {
    const c = CATEGORIES.find((x) => x.slug === f.slug)
    return c && { title: c.name, about: c.about, list: POSTS.filter((w) => w.cat === c.slug) }
  }
  if (f.by === 'topic') {
    const t = TOPICS.find((x) => x.slug === f.slug)
    return t && { title: t.name, about: t.about, list: POSTS.filter((w) => w.topics.includes(t.name)) }
  }
  return {
    title: 'Notes',
    about: 'Write-ups of my AI projects, and explainers for the ideas behind them, in plain words. Every number comes from the project’s own files and tests.',
    list: POSTS,
  }
}

const Pill = ({ to, on, children }: { to: string; on: boolean; children: ReactNode }) => (
  <a href={to} aria-current={on ? 'page' : undefined} className={`whitespace-nowrap ${on ? 'bg-ink px-1 text-paper' : 'hover:underline hover:underline-offset-4'}`}>
    {children}
  </a>
)

const count = (fn: (w: Writeup) => boolean) => POSTS.filter(fn).length

export default function Notes({ f }: { f: Filter }) {
  const info = filterInfo(f)!
  useEffect(() => {
    document.title = f.by === 'all' ? 'Notes · Saagnik Mondal' : `${info.title} · Notes · Saagnik Mondal`
  }, [f, info.title])
  return (
    <main className="relative z-10" data-explain="notes">
      <div className="page pb-24 pt-32 md:pt-40">
        <h1 className="font-serif text-[clamp(3.4rem,8vw,8rem)] leading-[0.95] tracking-[-0.02em]">{info.title}</h1>
        <p className="mt-6 max-w-[38rem] text-[clamp(1.05rem,1.4vw,1.25rem)] leading-[1.45] text-ink/75">{info.about}</p>

        <div className="mt-10 space-y-3 font-mono text-[11px] uppercase tracking-[0.12em]">
          <p className="flex flex-wrap gap-x-5 gap-y-2">
            <span className="w-[5.5rem] text-mute">Categories</span>
            <Pill to="/notes/" on={f.by === 'all'}>
              All ({POSTS.length})
            </Pill>
            {CATEGORIES.map((c) => (
              <Pill key={c.slug} to={catHref(c.slug)} on={f.by === 'category' && f.slug === c.slug}>
                {c.name} ({count((w) => w.cat === c.slug)})
              </Pill>
            ))}
          </p>
          <p className="flex flex-wrap gap-x-5 gap-y-2">
            <span className="w-[5.5rem] text-mute">Topics</span>
            {TOPICS.map((t) => ({ ...t, n: count((w) => w.topics.includes(t.name)) }))
              .filter((t) => t.n > 0)
              .sort((a, b) => b.n - a.n)
              .map((t) => (
                <Pill key={t.slug} to={`/notes/topic/${t.slug}/`} on={f.by === 'topic' && f.slug === t.slug}>
                  {t.name} ({t.n})
                </Pill>
              ))}
          </p>
        </div>

        <h2 className="sr-only">Entries</h2>
        <div className="mt-16 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {info.list.map((w, i) => (
            <div key={w.slug} data-explain={w.id ?? 'notes'}>
              <WriteupCard slug={w.slug} i={i} />
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
