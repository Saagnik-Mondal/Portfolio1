// Act I: each AI system is shown at work in a live window, beside its pipeline and its real
// result. The window replays while it is on screen; the pipeline strip lights up in step.
import { useRef } from 'react'
import { motion } from 'framer-motion'
import { chapters, type Chapter } from '../data/portfolio'
import { DEMOS } from '../demo'
import { Flow, useScript, Window } from '../demo/kit'
import { ActTitle, CountInView } from '../ui/act'
import { ArrowUpRight, Cite, EASE } from '../ui/kit'

function System({ c, index }: { c: Chapter; index: number }) {
  const demo = DEMOS[c.id]
  const ref = useRef<HTMLDivElement>(null)
  const { f, loop } = useScript(demo.frames, ref)
  const k = c.steps.findIndex((s) => s.value)
  const result = k >= 0 ? { value: c.steps[k].value!, text: c.steps[k].text, cite: `${c.id}:${k}` } : { value: c.headline, text: c.headlineLabel, cite: '' }
  const flip = index % 2 === 1
  const View = demo.View

  return (
    <section id={`card-${c.id}`} className="relative z-10 scroll-mt-10 border-t border-line py-[12svh]">
      <div className="page grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
        <div className={`lg:col-span-5 ${flip ? 'lg:order-2' : ''}`}>
          <p className="flex items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.2em] text-amber sm:text-[11px]">
            <span>{String(index + 1).padStart(2, '0')}</span>
            <span className="h-px w-8 bg-amber/40" />
            <span className="text-mute">{c.kind}</span>
          </p>
          <h3 className="mt-5 font-serif text-[clamp(2.2rem,4.2vw,4.4rem)] leading-[0.98] tracking-[-0.01em]">{c.title}</h3>
          <p className="mt-5 max-w-[32rem] text-[clamp(1rem,1.2vw,1.15rem)] leading-relaxed text-ink/65">{c.summary}</p>

          <div className="mt-8">
            <Flow stages={demo.flow} at={demo.stage[f]} />
          </div>

          <div className="mt-9 border-t border-line pt-6">
            <p className="text-[clamp(2.4rem,4.6vw,4.6rem)] font-medium leading-none tracking-[-0.05em] text-amber">
              <CountInView v={result.value} />
              {result.cite && <Cite k={result.cite} />}
            </p>
            <p className="mt-3 max-w-[30rem] text-[15px] leading-snug text-ink/75">{result.text}</p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.1em]">
            {c.tech.map((t) => (
              <span key={t} className="rounded-[4px] border border-ink/[0.12] px-2 py-1 text-ink/55">
                {t}
              </span>
            ))}
            {c.link ? (
              <a href={c.link} target="_blank" rel="noreferrer" className="ml-1 inline-flex items-center gap-1 text-ink hover:text-amber">
                Code <ArrowUpRight />
              </a>
            ) : (
              <span className="ml-1 text-mute">{c.note}</span>
            )}
          </div>
        </div>

        <motion.div
          ref={ref}
          className={`lg:col-span-7 ${flip ? 'lg:order-1' : ''}`}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10%' }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <Window title={demo.title} note={demo.note}>
            <View key={loop} f={f} />
          </Window>
        </motion.div>
      </div>
    </section>
  )
}

export default function Projects() {
  return (
    <div id="projects" className="relative z-10 scroll-mt-0">
      <ActTitle
        act="Act I · AI systems"
        title="Five systems, working."
        note="Each one is shown doing its job: answering and checking itself, getting tricked and getting fixed, watching itself. The results beside them are real."
      />
      {chapters.map((c, i) => (
        <System key={c.id} c={c} index={i} />
      ))}
    </div>
  )
}
