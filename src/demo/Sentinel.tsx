// ML Sentinel, watched by a person: the fraud model is serving and the panels are calm. The data
// starts to drift past the limit and an alert comes in. They open it: a new version is already
// training, it goes through the quality gate, and it replaces the live one with no restart.
// They check the versions list.
import { useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { motionOK } from '../lib/scroll'
import { step } from './director'
import { BAD, Btn, OK, Scene, Tools, finish, type Tool } from './kit'
import type { Demo } from './types'

const TAU = Math.PI * 2
const wave = (seed: number, n = 96, amp = 0.28) => Array.from({ length: n }, (_, i) => 0.5 + amp * Math.sin((i * TAU * 3) / 48 + seed) * Math.cos((i * TAU) / 48 + seed * 2))

function Spark({ seed }: { seed: number }) {
  const d = wave(seed)
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${(i / 47) * 100} ${(1 - v) * 40}`)
    .join(' ')
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-full w-full overflow-hidden">
      <motion.path d={d} fill="none" stroke="#7C8CF0" strokeWidth={1.3} vectorEffect="non-scaling-stroke" animate={motionOK ? { x: [0, -100] } : undefined} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }} />
    </svg>
  )
}

function Panel({ title, children, alert = false, sc }: { title: string; children: ReactNode; alert?: boolean; sc?: string }) {
  return (
    <div data-sc={sc} className="flex flex-col rounded-lg border bg-white p-3 transition-colors duration-500" style={{ borderColor: alert ? 'rgba(210,72,62,0.55)' : 'rgb(var(--ink) / 0.08)' }}>
      <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/45">{title}</p>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  )
}

type S = { level: number; alert: boolean; open: boolean; tools: Tool[]; live: 'A' | 'B'; versions: boolean }
const START: S = { level: 0, alert: false, open: false, tools: [], live: 'A', versions: false }

function App({ onEnd }: { onEnd: () => void }) {
  const [s, setS] = useState(START)
  const set = (p: Partial<S> | ((s: S) => Partial<S>)) => setS((o) => ({ ...o, ...(typeof p === 'function' ? p(o) : p) }))
  const add = (t: Tool) => set((o) => ({ tools: [...o.tools, t] }))

  const steps = [
    step('Watching every decision the fraud model makes', async (d) => {
      await d.point('p:pred')
      await d.wait(1100)
      await d.point('p:drift')
      await d.wait(700)
    }),
    step('The new data starts to look different', async (d) => {
      for (const l of [0.25, 0.5, 0.75]) {
        await d.act(() => set({ level: l }))
        await d.wait(650)
      }
      await d.act(() => set({ alert: true }))
      await d.wait(900)
    }),
    step('An alert. Open it', async (d) => {
      await d.click('alert')
      await d.wait(500)
    }),
    step('A new version is already training', async (d) => {
      await d.act(() => add({ name: 'retrain', target: 'fraud model on fresh data', state: 'running' }))
      await d.wait(1500)
      await d.act(() => set((o) => ({ tools: finish(o.tools, 'ok', 'model B') })))
      await d.wait(400)
    }),
    step('The quality gate: is it better than the live one?', async (d) => {
      await d.act(() => add({ name: 'quality gate', target: 'model B vs model A, same test', state: 'running' }))
      await d.wait(1300)
      await d.act(() => set((o) => ({ tools: finish(o.tools, 'ok', 'better') })))
      await d.wait(500)
    }),
    step('Swapped in, with no restart', async (d) => {
      await d.act(() => {
        add({ name: 'swap', target: 'model B goes live', state: 'running' })
      })
      await d.wait(800)
      await d.act(() => set((o) => ({ tools: finish(o.tools, 'ok', 'no restart'), live: 'B', level: 0, alert: false })))
      await d.wait(900)
    }),
    step('Check the versions', async (d) => {
      await d.click('versions')
      await d.wait(2400)
    }),
  ]

  const drift = Array.from({ length: 30 }, (_, i) => 0.12 + Math.max(0, i / 29 - 0.45) * 2 * s.level + 0.03 * Math.sin(i * 1.3))
  const path = drift.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i / 29) * 100} ${(1 - Math.min(0.95, v)) * 40}`).join(' ')

  return (
    <Scene steps={steps} onEnd={onEnd}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-ink/[0.07] px-4 py-2 text-[12px]">
          <span className="font-medium text-ink/80">Fraud model · live</span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink/60">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.alert ? BAD : OK }} />
            model {s.live} {s.alert ? '· data has changed' : '· healthy'}
          </span>
        </div>

        <div className="relative flex-1 p-4 pb-16">
          <div className="grid h-full grid-cols-2 grid-rows-[1fr_1fr_auto] gap-3">
            <Panel title="predictions / minute" sc="p:pred">
              <Spark seed={1} />
            </Panel>
            <Panel title="fraud score">
              <div className="flex h-full items-end gap-[3px]">
                {[30, 52, 70, 64, 44, 28, 16, 10, 6, 4, 3, 8].map((h, i) => (
                  <motion.span
                    key={i}
                    className="flex-1 rounded-t-sm"
                    style={{ background: i >= 10 ? '#F2A49C' : '#C9D3FA' }}
                    animate={motionOK ? { height: [`${h}%`, `${Math.max(3, h * 0.8)}%`, `${h}%`] } : { height: `${h}%` }}
                    transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.1 }}
                  />
                ))}
              </div>
            </Panel>
            <Panel title="data drift" alert={s.alert} sc="p:drift">
              <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-full w-full">
                <line x1="0" x2="100" y1={22} y2={22} stroke={BAD} strokeOpacity={0.5} strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
                <path d={path} style={{ transition: 'd 0.6s ease' }} fill="none" stroke={s.alert ? BAD : '#7C8CF0'} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="absolute right-0 top-0 font-mono text-[9.5px] uppercase tracking-[0.1em]" style={{ color: BAD, opacity: 0.6 }}>
                limit
              </span>
            </Panel>
            <Panel title="model in service">
              <div className="flex h-full flex-col justify-center gap-1">
                <p className="text-[16px] text-ink">model {s.live}</p>
                <p className="text-[11px]" style={{ color: s.alert ? BAD : OK }}>
                  {s.live === 'B' ? '● live · swapped in, no restart' : s.alert ? '● data has changed' : '● live · healthy'}
                </p>
              </div>
            </Panel>
            <div className="col-span-2 flex items-center gap-2">
              <Btn sc="versions" onClick={() => set({ versions: true, open: false })}>
                Versions
              </Btn>
              <span className="text-[11.5px] text-ink/40">4 of the 16 live panels</span>
            </div>
          </div>

          {/* the alert, and what happens after it */}
          {s.alert && !s.open && (
            <button
              type="button"
              tabIndex={-1}
              data-sc="alert"
              onClick={() => set({ open: true })}
              className="sc-btn sc-appear absolute bottom-[4.6rem] right-4 z-10 w-[min(17rem,80%)] rounded-lg border border-[rgba(210,72,62,0.35)] bg-white p-3 text-left shadow-[0_12px_30px_-12px_rgba(0,0,0,0.3)]"
            >
              <p className="text-[12.5px] text-ink">
                <span style={{ color: BAD }}>●</span> Drift alert
              </p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-ink/55">New data no longer looks like the training data.</p>
            </button>
          )}
          {s.open && (
            <div className="sc-appear absolute inset-x-4 bottom-[4.6rem] z-10 rounded-lg border border-ink/10 bg-white p-3 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.3)]">
              <p className="mb-2 text-[12px] text-ink/70">Drift alert · what happened next</p>
              <Tools list={s.tools} />
            </div>
          )}
          {s.versions && (
            <div className="sc-appear absolute inset-x-4 bottom-[4.6rem] z-10 rounded-lg border border-ink/10 bg-white p-3 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.3)]">
              <p className="mb-2 text-[12px] text-ink/70">Versions</p>
              {[
                ['model B', 'live', 'passed the quality gate'],
                ['model A', 'retired', 'replaced by model B'],
              ].map(([m, st, note]) => (
                <div key={m} className="flex items-center gap-3 border-t border-ink/[0.06] py-1.5 text-[12px]">
                  <span className="w-16 text-ink">{m}</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: st === 'live' ? OK : 'rgb(var(--ink) / 0.4)' }}>
                    {st}
                  </span>
                  <span className="ml-auto truncate text-ink/50">{note}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Scene>
  )
}

export const sentinel: Demo = {
  title: 'ml sentinel',
  note: 'Example run · the real dashboard has 16 live panels',
  App,
}
