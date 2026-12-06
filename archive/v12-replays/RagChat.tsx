// The self-correcting RAG system at work: it answers, checks every sentence against its
// sources, finds one it can't back up, searches again and rewrites only that sentence.
import { At, BAD, Mark, OK, Type } from './kit'
import type { Demo } from './types'

const Q = 'When was the Eiffel Tower built, and who designed it?'
const S1 = 'The Eiffel Tower was completed in 1889'
const S2 = 'for the World’s Fair in Paris'
const S3 = 'Gustave Eiffel drew the design himself.'
const S3b = 'It was designed by Maurice Koechlin and Émile Nouguier, engineers at Eiffel’s company'

function Src({ n, t, hot = false }: { n: number; t: string; hot?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2 py-1 text-[10.5px] ${hot ? 'border-amber/60 text-amber' : 'border-ink/15 text-ink/60'}`}>
      <span className="text-amber">[{n}]</span> {t}
    </span>
  )
}

function View({ f }: { f: number }) {
  const checked = f >= 5
  const fixed = f >= 7
  return (
    <div className="flex h-full flex-col gap-4 p-5 sm:p-6">
      {/* the question */}
      <div className="ml-auto max-w-[85%] rounded-lg rounded-br-sm bg-ink/[0.07] px-3.5 py-2.5 font-sans text-[13.5px] text-ink">
        <Type text={Q} cps={60} />
      </div>

      {/* the search */}
      <At f={f} at={1}>
        <p className="mb-2 text-[10.5px] uppercase tracking-[0.14em] text-mute">searching by words + by meaning</p>
        <div className="flex flex-wrap gap-2">
          <Src n={1} t="Eiffel Tower · history" />
          <Src n={2} t="Paris · World’s Fair 1889" />
          <At f={f} at={6}>
            <Src n={3} t="Koechlin & Nouguier · engineers" hot />
          </At>
        </div>
      </At>

      {/* the answer, sentence by sentence, then checked */}
      <At f={f} at={2} className="max-w-[92%] rounded-lg rounded-bl-sm border border-ink/10 px-3.5 py-3 font-sans text-[13.5px] leading-[1.65] text-ink/90">
        <span className="decoration-2 underline-offset-4" style={checked ? { textDecoration: 'underline', textDecorationColor: OK } : undefined}>
          <Type text={S1} />
          <sup className="ml-0.5 text-amber">[1]</sup>{' '}
        </span>
        {f >= 3 && (
          <span className="decoration-2 underline-offset-4" style={checked ? { textDecoration: 'underline', textDecorationColor: OK } : undefined}>
            <Type text={S2} />
            <sup className="ml-0.5 text-amber">[2]</sup>.{' '}
          </span>
        )}
        {f >= 4 && !fixed && (
          <span className={`decoration-2 underline-offset-4 transition-opacity ${f === 6 ? 'opacity-40 line-through' : ''}`} style={checked ? { textDecoration: f === 6 ? 'line-through' : 'underline wavy', textDecorationColor: BAD } : undefined}>
            <Type text={S3} />
          </span>
        )}
        {fixed && (
          <span className="decoration-2 underline-offset-4" style={{ textDecoration: f >= 8 ? 'underline' : undefined, textDecorationColor: OK, background: 'rgba(255,138,61,0.1)' }}>
            <Type text={S3b} />
            <sup className="ml-0.5 text-amber">[3]</sup>.
          </span>
        )}
      </At>

      {/* the checker's verdicts */}
      <div className="mt-auto space-y-1.5 border-t border-ink/10 pt-3">
        <At f={f} at={5} className="flex items-center justify-between gap-3">
          <span className="truncate text-ink/60">“completed in 1889”</span>
          <Mark ok>backed by [1]</Mark>
        </At>
        <At f={f} at={5} className="flex items-center justify-between gap-3">
          <span className="truncate text-ink/60">“World’s Fair in Paris”</span>
          <Mark ok>backed by [2]</Mark>
        </At>
        <At f={f} at={5} until={7} className="flex items-center justify-between gap-3">
          <span className="truncate text-ink/60">“Eiffel drew the design”</span>
          <Mark ok={false}>not in sources</Mark>
        </At>
        <At f={f} at={6} until={7} className="text-amber">↻ searching again for that one sentence…</At>
        <At f={f} at={8} className="flex items-center justify-between gap-3">
          <span className="truncate text-ink/60">“Koechlin and Nouguier”</span>
          <Mark ok>backed by [3]</Mark>
        </At>
      </div>
    </div>
  )
}

export const ragChat: Demo = {
  title: 'self-correcting-rag · chat',
  note: 'Example question · real result: 7 of 8 made-up answers caught',
  flow: ['question', 'search', 'answer', 'check', 'fix'],
  frames: [1600, 1500, 1500, 1300, 1700, 2200, 1700, 2600, 3200],
  stage: [0, 1, 2, 2, 2, 3, 4, 4, 3],
  View,
}
