// Every number on the site is a claim, and every claim has a source.
// Sources are numbered once, in reading order, like references in a paper.
import { chapters, publications, systems } from './portfolio'

export type Source = { n: number; key: string; value: string; claim: string; from: string; where: string }

const list: Source[] = []
const byKey = new Map<string, Source>()
// A paper and its project often state the same result. One claim gets one number.
const seen = new Map<string, Source>()
const add = (group: string, key: string, value: string, claim: string, from: string, where: string) => {
  const same = seen.get(`${group}|${value}`)
  if (same) return void byKey.set(key, same)
  const s = { n: list.length + 1, key, value, claim, from, where }
  list.push(s)
  byKey.set(key, s)
  seen.set(`${group}|${value}`, s)
}

publications.forEach((p, i) => {
  const short = p.story === '#medical' ? 'Calibrated tropical disease diagnosis' : 'Cross-encoder reranking for grounded RAG'
  p.results.forEach((r, k) => add(p.story.slice(1), `paper${i}:${k}`, r.value, r.label, short, `${p.venue}, ${p.year} · ${p.status}`))
})
chapters.forEach((c) =>
  c.steps.forEach((s, k) => {
    if (s.value && /\d/.test(s.value)) add(c.id, `${c.id}:${k}`, s.value, s.text, c.title.split(':')[0], `${c.kind} · ${c.year}`)
  }),
)
systems.forEach((s, i) => s.metrics.forEach((m, k) => add(`sys${i}`, `sys${i}:${k}`, m.value, m.label, s.title, s.kind)))

export const sources = list
export const source = (key: string) => byKey.get(key)
