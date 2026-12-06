// Our team's self-checking chatbot, used by a person: they type a question and send it. It
// searches, answers only from the pages it found, then checks every sentence. One sentence has
// no support; the person points at it, the chatbot searches again for that one sentence and
// rewrites just that part, and the person opens the new source.
import { useState } from 'react'
import { step } from './director'
import { BAD, Composer, OK, Scene, Thinking, Tools, finish, useFollow, type Tool } from './kit'
import type { Demo } from './types'

const Q = 'When was the Eiffel Tower built, and who designed it?'
const SOURCES = [
  { n: 1, t: 'Eiffel Tower · history', body: 'Completed in March 1889 as the entrance to the World’s Fair.' },
  { n: 2, t: 'Paris · World’s Fair 1889', body: 'The 1889 Exposition Universelle was held in Paris.' },
  { n: 3, t: 'Koechlin & Nouguier · engineers', body: 'The design came from Maurice Koechlin and Émile Nouguier, engineers at Eiffel’s company.' },
]

type S = {
  draft: string
  asked: boolean
  tools: Tool[]
  thinking: string[] | null
  answer: boolean
  checked: boolean
  peek: boolean
  found3: boolean
  fixed: boolean
  open: number | null
}
const START: S = { draft: '', asked: false, tools: [], thinking: null, answer: false, checked: false, peek: false, found3: false, fixed: false, open: null }

function App({ onEnd }: { onEnd: () => void }) {
  const [s, setS] = useState(START)
  const set = (p: Partial<S> | ((s: S) => Partial<S>)) => setS((o) => ({ ...o, ...(typeof p === 'function' ? p(o) : p) }))
  const add = (t: Tool) => set((o) => ({ tools: [...o.tools, t] }))
  const done = (note?: string) => set((o) => ({ tools: finish(o.tools, 'ok', note) }))
  const list = useFollow([s.asked, s.tools.length, s.answer, s.checked, s.fixed])

  const steps = [
    step('Ask a question', async (d) => {
      await d.type('chat:input', Q)
      await d.wait(250)
      await d.click('chat:send')
      await d.wait(500)
    }),
    step('It searches by words and by meaning', async (d) => {
      await d.act(() => {
        set({ thinking: ['Searching', 'Reading'] })
        add({ name: 'search', target: 'by words · “Eiffel Tower built designed”', state: 'running' })
      })
      await d.wait(900)
      await d.act(() => {
        done('2 pages')
        add({ name: 'search', target: 'by meaning · same question', state: 'running' })
      })
      await d.wait(800)
      await d.act(() => done('2 pages'))
      await d.wait(500)
    }),
    step('It answers only from those pages', async (d) => {
      await d.act(() => set({ thinking: null, answer: true }))
      await d.wait(1600)
    }),
    step('Then it checks every sentence', async (d) => {
      await d.act(() => {
        set({ thinking: ['Checking'] })
        add({ name: 'check', target: '3 sentences against [1] [2]', state: 'running' })
      })
      await d.wait(1100)
      await d.act(() => set((o) => ({ thinking: null, checked: true, tools: finish(o.tools, 'failed', '1 unsupported') })))
      await d.wait(700)
    }),
    step('One sentence isn’t in any source', async (d) => {
      await d.point('s3')
      await d.act(() => set({ peek: true }))
      await d.wait(1700)
      await d.act(() => set({ peek: false }))
    }),
    step('It searches again, for that sentence only', async (d) => {
      await d.act(() => {
        set({ thinking: ['Searching'] })
        add({ name: 'search', target: '“who designed the Eiffel Tower”', state: 'running' })
      })
      await d.wait(1000)
      await d.act(() => set((o) => ({ found3: true, tools: finish(o.tools, 'ok', 'found [3]') })))
      await d.wait(500)
    }),
    step('And rewrites just that part', async (d) => {
      await d.act(() => set({ thinking: null, fixed: true }))
      await d.wait(1400)
    }),
    step('Open the new source to see', async (d) => {
      await d.click('src:3')
      await d.wait(2600)
    }),
  ]

  const ok = { textDecoration: 'underline', textDecorationColor: OK, textDecorationThickness: 2, textUnderlineOffset: 4 }
  return (
    <Scene steps={steps} onEnd={onEnd}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-ink/[0.07] px-5 py-2.5 text-[12px]">
          <span className="font-medium text-ink/80">Ask the library</span>
          <span className="text-ink/45">answers only from sources</span>
        </div>
        <div ref={list} className="flex-1 space-y-4 overflow-y-auto px-5 pb-28 pt-4">
          {s.asked && <div className="sc-appear ml-auto w-fit max-w-[85%] rounded-xl rounded-br-sm bg-ink/[0.06] px-3.5 py-2 text-ink">{Q}</div>}
          <Tools list={s.tools} />
          {s.answer && (
            <div className="sc-appear max-w-[95%] leading-[1.7] text-ink/90">
              <span style={s.checked ? ok : undefined}>The Eiffel Tower was completed in 1889</span>
              <sup className="ml-0.5 text-[10px] text-ink/50">[1]</sup> <span style={s.checked ? ok : undefined}>for the World’s Fair in Paris</span>
              <sup className="ml-0.5 text-[10px] text-ink/50">[2]</sup>.{' '}
              {!s.fixed ? (
                <span
                  data-sc="s3"
                  className="relative"
                  style={s.checked ? { textDecoration: 'underline wavy', textDecorationColor: BAD, textUnderlineOffset: 4, background: s.peek ? 'rgba(210,72,62,0.08)' : undefined } : undefined}
                >
                  Gustave Eiffel drew the design himself.
                  {s.peek && (
                    <span className="sc-appear absolute left-0 top-full z-10 mt-2 w-max max-w-[16rem] rounded-md bg-ink px-2.5 py-1.5 text-[11.5px] leading-snug text-paper">
                      Not found in [1] or [2]. Searching again.
                    </span>
                  )}
                </span>
              ) : (
                <span className="sc-appear rounded-sm bg-[#CDEFB0]/60 px-0.5" style={ok}>
                  It was designed by Maurice Koechlin and Émile Nouguier, engineers at Eiffel’s company
                  <sup className="ml-0.5 text-[10px] text-ink/50">[3]</sup>.
                </span>
              )}
            </div>
          )}
          {s.thinking && <Thinking words={s.thinking} />}
          {s.answer && (
            <div className="flex flex-wrap gap-1.5">
              {SOURCES.filter((x) => x.n < 3 || s.found3).map((x) => (
                <button
                  key={x.n}
                  type="button"
                  tabIndex={-1}
                  data-sc={`src:${x.n}`}
                  onClick={() => set((o) => ({ open: o.open === x.n ? null : x.n }))}
                  className={`sc-btn sc-appear rounded-md border px-2 py-1 text-[11px] ${s.open === x.n ? 'border-ink bg-ink text-paper' : 'border-ink/10 bg-white text-ink/65'}`}
                >
                  [{x.n}] {x.t}
                </button>
              ))}
            </div>
          )}
          {s.open && <p className="sc-appear rounded-md border border-ink/10 bg-white px-3 py-2 text-[12px] text-ink/70">“{SOURCES[s.open - 1].body}”</p>}
        </div>
        <div className="absolute inset-x-0 bottom-12 px-5">
          <Composer value={s.draft} onChange={(v) => set({ draft: v })} onSend={() => set({ asked: true, draft: '' })} placeholder="Ask about the documents…" />
        </div>
      </div>
    </Scene>
  )
}

export const ragChat: Demo = {
  title: 'self-checking chatbot',
  note: 'Example question · real result: caught 7 of 8 made-up answers in a test',
  App,
}
