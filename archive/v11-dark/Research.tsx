import { motion } from 'framer-motion'
import { publications } from '../data/portfolio'
import { scrollToId } from '../lib/scroll'
import { ActTitle, CountInView } from '../ui/act'
import { ArrowRight, Cite, EASE, Reveal } from '../ui/kit'

// Act II: the two papers, set large, like a film's title cards.
export default function Research() {
  return (
    <section id="research" className="relative z-10 scroll-mt-0">
      <ActTitle act="Act II · Research" title="Two papers." note="One accepted, with me as lead author. One on retrieval for RAG, submitted, as co-author." />
      {publications.map((p, i) => {
        const accepted = p.status === 'Accepted'
        return (
          <article key={p.title} className="page grid gap-10 border-t border-line py-[12svh] lg:grid-cols-12">
            <div className="flex items-start justify-between gap-6 lg:col-span-3 lg:flex-col">
              <p className="outline-text font-serif text-[clamp(5rem,11vw,10rem)] leading-[0.8]">{String(i + 1).padStart(2, '0')}</p>
              <motion.span
                className={`inline-block rounded-[3px] border-2 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.24em] ${accepted ? 'border-signal text-signal' : 'border-ink/50 text-ink/70'}`}
                initial={{ opacity: 0, scale: 1.8, rotate: -14 }}
                whileInView={{ opacity: 1, scale: 1, rotate: -7 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.5, delay: 0.4, ease: [0.5, 0, 0.2, 1.4] }}
              >
                {accepted ? 'Accepted' : 'Submitted'}
              </motion.span>
            </div>
            <div className="lg:col-span-9">
              <Reveal>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-amber">
                  {p.role} · {p.venue} · {p.year}
                </p>
                <h3 className="mt-6 font-serif text-[clamp(2rem,4.3vw,4.6rem)] leading-[1.02] tracking-[-0.01em]">{p.title}</h3>
              </Reveal>
              {p.results.length > 0 && (
                <dl className="mt-14 grid gap-10 border-t border-line pt-9 sm:grid-cols-3">
                  {p.results.map((r, k) => (
                    <motion.div
                      key={r.label}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-60px' }}
                      transition={{ duration: 0.8, delay: k * 0.12, ease: EASE }}
                    >
                      <dd className={`font-medium leading-none tracking-[-0.05em] text-[clamp(2.8rem,4.4vw,4.4rem)] ${k === 0 ? 'text-amber' : ''}`}>
                        <CountInView v={r.value} />
                        <Cite k={`paper${i}:${k}`} />
                      </dd>
                      <dt className="mt-3 text-[13.5px] leading-snug text-ink/60">{r.label}</dt>
                    </motion.div>
                  ))}
                </dl>
              )}
              <Reveal delay={0.2}>
                <p className={`max-w-[46rem] text-[16px] leading-[1.75] text-ink/70 ${p.results.length ? 'mt-12' : 'mt-10 border-t border-line pt-9'}`}>{p.abstract}</p>
                {p.story && (
                  <button onClick={() => scrollToId(`card-${p.story}`)} className="btn mt-9">
                    Watch the ragbench scene <ArrowRight />
                  </button>
                )}
              </Reveal>
            </div>
          </article>
        )
      })}
    </section>
  )
}
