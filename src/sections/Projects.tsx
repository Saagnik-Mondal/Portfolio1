import { chapters } from '../data/portfolio'
import { source } from '../data/sources'
import { HOLO } from '../ui/Holo'
import { ArrowUpRight, Card, Cite, Compare, Glyph, More, Section } from '../ui/kit'

// Each project is a piece, for a reason.
const PIECE: Record<string, { g: string; name: string; why: string }> = {
  medical: { g: '♗', name: 'Bishop', why: 'Sees along the long diagonal: five datasets, one calibrated model.' },
  rag: { g: '♖', name: 'Rook', why: 'Moves in straight lines: retrieve, rerank, then answer or decline.' },
  isl: { g: '♘', name: 'Knight', why: 'The only piece that jumps: from sign to speech.' },
  leak: { g: '♙', name: 'Pawn', why: 'Small, but it stops a fake win.' },
  fraud: { g: '♛', name: 'Queen', why: 'Watches every line at once.' },
}

// How I work. Each rule is backed by a result, cited.
const rules = [
  { title: 'Test on people it never met.', value: '79.3%', cite: 'isl:4' },
  { title: 'Distrust a perfect score.', value: '0.914', cite: 'fraud:3' },
  { title: 'Know when not to answer.', value: '84%', cite: 'rag:5' },
]

export default function Projects() {
  return (
    <Section
      id="projects"
      n="02"
      label="Projects · the knight"
      glyph="♘"
      title="Pieces that jump to new squares."
      note="Five projects. Each one is judged on data it never saw in training."
    >
      <Card>
        <p className="label">Three rules</p>
        <ul className="mt-4 border-t border-line">
          {rules.map((r) => (
            <li key={r.title} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
              <span className="text-[15px] font-medium tracking-[-0.01em]">{r.title}</span>
              <span className="shrink-0 text-[1.35rem] font-medium tracking-[-0.03em] text-signal">
                {r.value}
                <Cite k={r.cite} />
              </span>
            </li>
          ))}
        </ul>
      </Card>

      {chapters.map((c, idx) => {
        const piece = PIECE[c.id]
        const headlineKey = c.steps.findIndex((s) => s.value === c.headline)
        return (
          <Card key={c.id} id={`card-${c.id}`}>
            {HOLO[c.id] && (() => {
              const V = HOLO[c.id]
              return <V />
            })()}
            <p className="flex items-start gap-2.5 text-[13.5px] leading-snug text-ink/65">
              <Glyph g={piece.g} className="mt-[1px] text-[18px]" />
              <span>
                <span className="font-medium text-ink">{piece.name}.</span> {piece.why}
              </span>
            </p>
            <p className="label mt-6">
              {String(idx + 1).padStart(2, '0')} · {c.kind} · {c.year}
            </p>
            <h3 className="mt-3 text-[clamp(1.6rem,2.3vw,2.1rem)] font-medium leading-[1.08] tracking-[-0.03em]">{c.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-ink/75">{c.summary}</p>

            <div className="mt-6 flex items-end gap-4 border-t border-line pt-5">
              <p className="text-[2.6rem] font-medium leading-none tracking-[-0.05em] text-signal">
                {c.headline}
                {headlineKey >= 0 && source(`${c.id}:${headlineKey}`) && <Cite k={`${c.id}:${headlineKey}`} />}
              </p>
              <p className="pb-1 text-[13px] leading-snug text-ink/65">{c.headlineLabel}</p>
            </div>
            {c.id === 'isl' && (
              <div className="mt-5">
                <Compare label="Top-1 on webcam-quality video" a={['before', 44.9]} b={['after', 57.4]} max={100} fmt={(v) => `${v}%`} />
              </div>
            )}
            {c.id === 'rag' && (
              <div className="mt-5">
                <Compare label="Questions answered" a={['before', 16]} b={['calibrated', 54]} max={100} fmt={(v) => `${v}%`} />
              </div>
            )}

            <More label="How it was built and tested">
              <ol className="border-t border-line">
                {c.steps.map((s, k) => (
                  <li key={k} className="grid grid-cols-[1.8rem_1fr] gap-x-2 border-b border-line py-2.5">
                    <span className="pt-0.5 font-mono text-[11px] text-ink/35">{String(k + 1).padStart(2, '0')}</span>
                    <span className="text-[14px] leading-snug text-ink/75">
                      {s.value && (
                        <span className="mr-1.5 font-medium text-ink">
                          {s.value}
                          {source(`${c.id}:${k}`) && <Cite k={`${c.id}:${k}`} />}
                        </span>
                      )}
                      {s.text}
                    </span>
                  </li>
                ))}
              </ol>
            </More>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {c.tech.map((t) => (
                  <span key={t} className="rounded-full border border-ink/20 px-2.5 py-1 font-mono text-[11px]">
                    {t}
                  </span>
                ))}
              </div>
              {c.link ? (
                <a href={c.link} target="_blank" rel="noreferrer" className="ulink inline-flex items-center gap-1 text-[14px]">
                  Code <ArrowUpRight />
                </a>
              ) : (
                <span className="text-[13px] text-mute">{c.note}</span>
              )}
            </div>
          </Card>
        )
      })}
    </Section>
  )
}
