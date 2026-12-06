// ragbench, used by a person: the dataset is already loaded; they tick the four ways of searching,
// press Run, and each one is graded against the experts' answers. They sort by score, look at
// the slow one, then switch to the second test: answer, or say "I don't know". The numbers are
// the real results.
import { useState } from 'react'
import { step } from './director'
import { BAD, Btn, OK, Scene } from './kit'
import type { Demo } from './types'

const METHODS = [
  { id: 'words', name: 'by words (BM25)', score: 0.669, ms: '7.9 ms' },
  { id: 'meaning', name: 'by meaning', score: 0.721, ms: '30 ms' },
  { id: 'both', name: 'both together', score: 0.726, ms: '59 ms' },
  { id: 'rerank', name: 'both + double-check', score: 0.696, ms: '3,145 ms', slow: true },
]
type Row = { state: 'wait' | 'run' | 'done' }
type S = { on: string[]; rows: Record<string, Row>; ran: boolean; sorted: boolean; tab: 'search' | 'abstain'; look: string | null }
const START: S = { on: [], rows: {}, ran: false, sorted: false, tab: 'search', look: null }

function App({ onEnd }: { onEnd: () => void }) {
  const [s, setS] = useState(START)
  const set = (p: Partial<S> | ((s: S) => Partial<S>)) => setS((o) => ({ ...o, ...(typeof p === 'function' ? p(o) : p) }))
  const toggle = (id: string) => set((o) => ({ on: o.on.includes(id) ? o.on.filter((x) => x !== id) : [...o.on, id] }))
  const row = (id: string, state: Row['state']) => set((o) => ({ rows: { ...o.rows, [id]: { state } } }))

  const steps = [
    step('SciFact is loaded: 300 claims, experts’ answers', async (d) => {
      await d.point('dataset')
      await d.wait(1300)
    }),
    step('Pick four ways of searching', async (d) => {
      for (const m of METHODS) {
        await d.click(`m:${m.id}`)
        await d.wait(120)
      }
      await d.wait(300)
    }),
    step('Run: each one graded against the experts', async (d) => {
      await d.click('run')
      await d.act(() => set({ ran: true }))
      for (const m of METHODS) {
        await d.act(() => row(m.id, 'run'))
        await d.wait(m.slow ? 1500 : 650)
        await d.act(() => row(m.id, 'done'))
      }
      await d.wait(600)
    }),
    step('Sort by score', async (d) => {
      await d.click('sort')
      await d.wait(900)
      await d.point('r:both')
      await d.act(() => set({ look: 'both' }))
      await d.wait(1300)
    }),
    step('The double-check was slower, and no better here', async (d) => {
      await d.point('t:rerank')
      await d.act(() => set({ look: 'rerank' }))
      await d.wait(1800)
      await d.act(() => set({ look: null }))
    }),
    step('Answer, or say “I don’t know”', async (d) => {
      await d.click('tab:abstain')
      await d.wait(2600)
    }),
  ]

  const shown = s.sorted ? [...METHODS].sort((a, b) => b.score - a.score) : METHODS
  return (
    <Scene steps={steps} onEnd={onEnd}>
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-1 border-b border-ink/[0.07] px-4 pt-2 text-[12px]">
          {(['search', 'abstain'] as const).map((t) => (
            <button
              key={t}
              type="button"
              tabIndex={-1}
              data-sc={`tab:${t}`}
              onClick={() => set({ tab: t })}
              className={`sc-btn -mb-px border-b-2 px-3 py-2 ${s.tab === t ? 'border-ink text-ink' : 'border-transparent text-ink/45'}`}
            >
              {t === 'search' ? 'Search quality' : 'Answer or abstain'}
            </button>
          ))}
        </div>

        {s.tab === 'search' ? (
          <div className="flex-1 space-y-4 overflow-hidden p-4 pb-16 sm:p-5">
            <div data-sc="dataset" className="flex items-center justify-between rounded-lg border border-ink/10 bg-white px-3 py-2">
              <span>
                <span className="text-ink">SciFact</span> <span className="text-ink/45">· 5,183 abstracts · 300 claims</span>
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: OK }}>
                loaded
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {METHODS.map((m) => {
                const on = s.on.includes(m.id)
                return (
                  <button
                    key={m.id}
                    type="button"
                    tabIndex={-1}
                    data-sc={`m:${m.id}`}
                    onClick={() => toggle(m.id)}
                    className={`sc-btn inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11.5px] ${on ? 'border-ink/60 bg-ink/[0.04] text-ink' : 'border-ink/10 bg-white text-ink/55'}`}
                  >
                    <span className={`grid h-3 w-3 place-items-center rounded-[3px] border text-[8px] ${on ? 'border-ink bg-ink text-paper' : 'border-ink/30'}`}>{on ? '✓' : ''}</span>
                    {m.name}
                  </button>
                )
              })}
              <Btn sc="run" primary onClick={() => {}} className="ml-auto h-7 px-3">
                Run
              </Btn>
            </div>

            <div className="overflow-hidden rounded-lg border border-ink/10 bg-white">
              <div className="grid grid-cols-[1fr_4.8rem_4.8rem] gap-2 border-b border-ink/[0.07] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/45">
                <span>way of searching</span>
                <button type="button" tabIndex={-1} data-sc="sort" onClick={() => set({ sorted: true })} className="sc-btn text-right uppercase">
                  nDCG@10 {s.sorted ? '↓' : '↕'}
                </button>
                <span className="text-right">time</span>
              </div>
              {!s.ran && <p className="px-3 py-6 text-center text-[12px] text-ink/40">Pick the ways of searching, then Run.</p>}
              {s.ran &&
                shown.map((m) => {
                  const r = s.rows[m.id]?.state ?? 'wait'
                  const best = s.sorted && m.id === 'both'
                  return (
                    <div
                      key={m.id}
                      data-sc={`r:${m.id}`}
                      className="grid grid-cols-[1fr_4.8rem_4.8rem] items-center gap-2 border-b border-ink/[0.05] px-3 py-2 transition-colors last:border-0"
                      style={{ background: s.look === m.id || best ? (m.slow ? 'rgba(210,72,62,0.06)' : 'rgba(205,239,176,0.45)') : undefined }}
                    >
                      <span className="text-ink/80">
                        {m.name} {best && <span className="ml-1 text-[10px] text-ink/50">best</span>}
                      </span>
                      <span className="text-right font-mono tabular-nums">{r === 'done' ? m.score.toFixed(3) : r === 'run' ? <span className="sc-shimmer">grading</span> : '—'}</span>
                      <span data-sc={`t:${m.id}`} className="text-right font-mono tabular-nums" style={{ color: r === 'done' && m.slow ? BAD : 'rgb(var(--ink) / 0.5)' }}>
                        {r === 'done' ? m.ms : ''}
                      </span>
                    </div>
                  )
                })}
            </div>
            {s.look === 'rerank' && <p className="sc-appear text-[12px] text-ink/60">About 50× slower than both together, and a lower score on this data.</p>}
          </div>
        ) : (
          <div className="sc-appear flex-1 space-y-5 p-5 pb-16">
            <p className="text-ink/70">Questions answered, at about the same precision (about 84% right):</p>
            {[
              { k: 'answering on the raw score', v: 15.7, c: 'rgb(var(--ink) / 0.25)' },
              { k: 'knows when to say “I don’t know”', v: 54, c: '#9BD27A' },
            ].map((b) => (
              <div key={b.k}>
                <div className="mb-1.5 flex justify-between text-[12.5px]">
                  <span className="text-ink/70">{b.k}</span>
                  <span className="font-mono tabular-nums text-ink">{b.v}%</span>
                </div>
                <div className="h-2.5 rounded bg-ink/[0.06]">
                  <div className="sc-bar h-2.5 rounded" style={{ width: `${b.v}%`, background: b.c }} />
                </div>
              </div>
            ))}
            <p className="text-[12.5px] text-ink/60">
              <span style={{ color: OK }}>✓</span> 3.4× more questions answered, by declining the ones it can’t back up.
            </p>
          </div>
        )}
      </div>
    </Scene>
  )
}

export const bench: Demo = {
  title: 'ragbench',
  note: 'Real results on SciFact (BEIR) · score = nDCG@10',
  App,
}
