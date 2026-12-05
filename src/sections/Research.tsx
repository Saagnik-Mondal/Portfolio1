import { publications } from '../data/portfolio'
import { scrollToId } from '../lib/scroll'
import { ArrowRight, Card, Cite, More, Section } from '../ui/kit'

// What each paper did, in plain words, and the piece it stands on.
const extra: Record<string, { card: string; abstract: string }> = {
  '#medical': {
    card: 'medical',
    abstract:
      'Five clinical datasets were merged, and 7,368 duplicate records that were inflating results were removed, leaving 10,895 unique cases across 33 diseases. A 500-tree random forest was calibrated with isotonic regression and histogram binning, so its confidence matches how often it is right, and SHAP explains every prediction.',
  },
  '#rag': {
    card: 'rag',
    abstract:
      'Built on ragbench, which compares keyword (BM25), dense, hybrid and reranked retrieval for LLM answers. A cross-encoder re-reads and reorders the shortlist, and calibrated confidence lets the system decline to answer when the evidence is weak.',
  },
}

export default function Research() {
  return (
    <Section
      id="research"
      n="01"
      label="Research · the queen"
      glyph="♕"
      title="The strongest piece on my board."
      note="Two papers: one accepted with me as lead author, one under review as co-author."
    >
      {publications.map((p, i) => {
        const x = extra[p.story]
        return (
          <Card key={p.title}>
            <div className="flex flex-wrap items-center gap-3">
              {p.status === 'Accepted' ? (
                <span className="rounded-full bg-signal px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.1em] text-white">Accepted</span>
              ) : (
                <span className="rounded-full border border-ink/40 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.1em]">Under review</span>
              )}
              <span className="label">
                Paper {String(i + 1).padStart(2, '0')} · {p.year} · {p.role}
              </span>
            </div>
            <h3 className="mt-5 text-[clamp(1.45rem,2vw,1.85rem)] font-medium leading-[1.12] tracking-[-0.03em]">{p.title}</h3>
            <p className="mt-2 text-[13.5px] text-ink/60">{p.venue}</p>

            <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-5">
              {p.results.map((r, k) => (
                <div key={r.label}>
                  <dd className={`font-medium leading-none tracking-[-0.04em] ${r.value.length > 8 ? 'text-[1.15rem]' : 'text-[1.7rem]'} ${k === 0 ? 'text-signal' : ''}`}>
                    {r.value}
                    <Cite k={`paper${i}:${k}`} />
                  </dd>
                  <dt className="mt-2 text-[12px] leading-snug text-ink/65">{r.label}</dt>
                </div>
              ))}
            </dl>

            <More label="Abstract, in short">
              <p className="text-[15px] leading-[1.65] text-ink/80">{x.abstract}</p>
            </More>
            <button onClick={() => scrollToId(`card-${x.card}`)} className="btn mt-6">
              Its model card <ArrowRight />
            </button>
          </Card>
        )
      })}
    </Section>
  )
}
