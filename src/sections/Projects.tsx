// Work: five AI systems, each a short entry. On wide screens one live window sits beside the
// list and shows whichever system you are reading, doing its job; on phones each entry has
// its own window.
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { chapters, type Chapter } from '../data/portfolio'
import { DEMOS } from '../demo'
import { useScript, Window } from '../demo/kit'
import { ArrowUpRight, EASE } from '../ui/kit'

function Live({ id }: { id: Chapter['id'] }) {
  const demo = DEMOS[id]
  const ref = useRef<HTMLDivElement>(null)
  const { f, loop } = useScript(demo.frames, ref)
  const View = demo.View
  return (
    <div ref={ref}>
      <Window title={demo.title} note={demo.note}>
        <View key={loop} f={f} />
      </Window>
    </div>
  )
}

function Entry({ c, index, onActive }: { c: Chapter; index: number; onActive: (i: number) => void }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && onActive(index), { rootMargin: '-45% 0px -45% 0px' })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [index, onActive])

  return (
    <article ref={ref} id={`card-${c.id}`} data-swarm className="scroll-mt-24 py-14 lg:flex lg:min-h-[78svh] lg:flex-col lg:justify-center lg:py-0">
      <p data-drop className="font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
        {String(index + 1).padStart(2, '0')} · {c.kind}
      </p>
      <h3 data-drop className="mt-4 font-serif text-[clamp(2.1rem,3.6vw,3.6rem)] leading-[1.02] tracking-[-0.01em]">
        <span data-mark>{c.title}</span>
      </h3>
      <p data-drop className="mt-4 max-w-[30rem] text-[16px] leading-relaxed text-ink/65">{c.summary}</p>
      <div data-drop className="mt-7 flex items-baseline gap-4">
        <span className="text-[clamp(2rem,3vw,2.8rem)] font-medium tracking-[-0.04em] text-amber">{c.headline}</span>
        <span className="max-w-[14rem] text-[13.5px] leading-snug text-ink/60">{c.headlineLabel}</span>
      </div>
      <div data-drop className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.1em] text-mute">
        <span>{c.tech.slice(0, 4).join(' · ')}</span>
        {c.link && (
          <a href={c.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-ink hover:text-signal">
            Code <ArrowUpRight />
          </a>
        )}
      </div>
      <div data-drop className="mt-8 lg:hidden">
        <Live id={c.id} />
      </div>
    </article>
  )
}

export default function Projects() {
  const [active, setActive] = useState(0)
  return (
    <section id="work" className="relative z-10 scroll-mt-10 py-[10svh]">
      <div className="page">
        <div data-swarm>
          <h2 data-drop className="font-serif text-[clamp(3rem,7vw,7.5rem)] leading-none tracking-[-0.02em]">Work</h2>
          <p data-drop className="mt-4 max-w-[34rem] text-[16px] text-ink/60">Five AI systems I built, each shown doing its job. The results are real.</p>
        </div>

        <div className="mt-6 grid gap-x-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {chapters.map((c, i) => (
              <Entry key={c.id} c={c} index={i} onActive={setActive} />
            ))}
          </div>
          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-[12svh] py-[6svh]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={chapters[active].id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <Live id={chapters[active].id} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
