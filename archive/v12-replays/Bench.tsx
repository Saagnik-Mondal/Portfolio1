// ragbench at work: four ways of searching, scored against experts' answers, then the system
// learns when to answer and when to say "I don't know". The numbers are the real results
// (resumes/Interview_Prep/Project_Guide.md).
import { motion } from 'framer-motion'
import { At, OK } from './kit'
import type { Demo } from './types'

const ROWS = [
  { name: 'by words (BM25)', score: '0.669', ms: '7.9 ms' },
  { name: 'by meaning', score: '0.721', ms: '30 ms' },
  { name: 'both together', score: '0.726', ms: '59 ms', best: true },
  { name: 'both + double-check', score: '0.696', ms: '3,145 ms', slow: true },
]

function View({ f }: { f: number }) {
  return (
    <div className="flex h-full flex-col p-4 sm:p-5">
      <At f={f} at={0}>
        <p className="text-ink/60">
          <span className="text-amber">›</span> loading SciFact: 5,183 science abstracts, 300 test claims
        </p>
        <p className="mb-4 text-ink/60">
          <span className="text-amber">›</span> grading every search against the experts’ answers
        </p>
      </At>

      <div className="rounded-lg border border-ink/10">
        <div className="grid grid-cols-[1fr_4.5rem_5rem] gap-2 border-b border-ink/10 px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-mute">
          <span>search method</span>
          <span className="text-right">score</span>
          <span className="text-right">time</span>
        </div>
        {ROWS.map((r, i) => (
          <At key={r.name} f={f} at={i + 1}>
            <div className={`grid grid-cols-[1fr_4.5rem_5rem] items-center gap-2 px-3 py-2 ${r.best ? 'bg-amber/10' : ''}`}>
              <span className={r.best ? 'text-amber' : 'text-ink/75'}>
                {r.name} {r.best && <span className="text-[10px]">★ best</span>}
              </span>
              <span className={`text-right tabular-nums ${r.best ? 'text-amber' : ''}`}>{r.score}</span>
              <span className={`text-right tabular-nums ${r.slow ? 'text-[#FF6B5E]' : 'text-ink/55'}`}>{r.ms}</span>
            </div>
          </At>
        ))}
      </div>
      <At f={f} at={4} className="mt-2 text-[10.5px] text-mute">
        the double-check was ~50× slower and no better on this data
      </At>

      <At f={f} at={5} className="mt-auto">
        <p className="mb-3 text-[10.5px] uppercase tracking-[0.14em] text-mute">questions answered, at about the same precision</p>
        {[
          { k: 'answers on raw score', v: 15.7, c: 'bg-ink/25', t: 'text-ink/60' },
          { k: 'knows when to say “I don’t know”', v: 54, c: 'bg-amber', t: 'text-amber' },
        ].map((b) => (
          <div key={b.k} className="mb-2">
            <div className="mb-1 flex justify-between">
              <span className={b.t}>{b.k}</span>
              <span className={`tabular-nums ${b.t}`}>{b.v}%</span>
            </div>
            <div className="h-2 rounded bg-ink/[0.06]">
              <motion.div className={`h-2 rounded ${b.c}`} initial={{ width: 0 }} animate={{ width: `${b.v}%` }} transition={{ duration: 1.1, ease: 'easeOut' }} />
            </div>
          </div>
        ))}
        <At f={f} at={6} className="mt-2" >
          <span style={{ color: OK }}>✓</span> <span className="text-ink/60">3.4× more questions answered</span>
        </At>
      </At>
    </div>
  )
}

export const bench: Demo = {
  title: 'ragbench · evaluation run',
  note: 'Real results on SciFact (BEIR) · score = nDCG@10',
  flow: ['load data', '4 search methods', 'grade vs experts', 'answer or abstain'],
  frames: [1500, 900, 900, 1100, 1900, 2400, 3200],
  stage: [0, 1, 1, 2, 2, 3, 3],
  View,
}
