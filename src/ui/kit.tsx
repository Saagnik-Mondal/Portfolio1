import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { source } from '../data/sources'

export const EASE = [0.22, 1, 0.36, 1] as const

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.85, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/**
 * A citation: [n] after a claim. Hover, focus or tap shows where the number comes from,
 * and links to the full reference list.
 */
export function Cite({ k }: { k: string }) {
  const s = source(k)
  const [open, setOpen] = useState(false)
  const [edge, setEdge] = useState<'mid' | 'left' | 'right'>('mid')
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    addEventListener('pointerdown', close)
    return () => removeEventListener('pointerdown', close)
  }, [open])

  if (!s) return null
  const show = () => {
    const r = ref.current?.getBoundingClientRect()
    if (r) setEdge(r.left < 170 ? 'left' : innerWidth - r.right < 170 ? 'right' : 'mid')
    setOpen(true)
  }
  return (
    <span
      ref={ref}
      className="cite"
      data-open={open ? '1' : '0'}
      onMouseEnter={show}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={`Source ${s.n}: ${s.from}`}
        aria-expanded={open}
        onFocus={show}
        onBlur={() => setOpen(false)}
        onClick={show}
      >
        [{s.n}]
      </button>
      <span className="cite-card" data-edge={edge} role="tooltip">
        <span className="block rounded-lg border border-ink/15 bg-card p-4 font-sans text-[13px] font-normal leading-snug tracking-normal text-ink shadow-[0_18px_40px_-18px_rgba(18,18,18,0.35)]">
          <span className="label flex items-center justify-between">
            <span>
              Source <span className="text-signal">[{s.n}]</span>
            </span>
            <a href={`#ref-${s.n}`} className="hover:text-ink">
              all references ↓
            </a>
          </span>
          <span className="mt-3 block text-[22px] font-medium leading-none tracking-[-0.02em]">{s.value}</span>
          <span className="mt-2 block text-ink/80">{s.claim}</span>
          <span className="mt-3 block border-t border-line pt-2 font-mono text-[11px] text-mute">
            {s.from} · {s.where}
          </span>
        </span>
      </span>
    </span>
  )
}

export const ArrowUpRight = ({ className = 'h-3 w-3' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
    <path d="M5 11L11 5M6 5h5v5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const ArrowRight = ({ className = 'h-3 w-3' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
    <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/** Two-value comparison bars, drawn to scale. Only for real before/after pairs. */
export function Compare({ label, a, b, max, fmt }: { label: string; a: [string, number]; b: [string, number]; max: number; fmt: (v: number) => string }) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className="mt-3 space-y-2">
        {[a, b].map(([name, v], i) => (
          <div key={name} className="grid grid-cols-[6.5rem_1fr_3.5rem] items-center gap-3 font-mono text-[12px]">
            <span className="text-ink/70">{name}</span>
            <span className="relative h-2 bg-ink/[0.07]">
              <motion.span
                className={`absolute inset-y-0 left-0 ${i ? 'bg-signal' : 'bg-ink/45'}`}
                initial={{ width: 0 }}
                whileInView={{ width: `${(v / max) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, delay: 0.15 + i * 0.15, ease: EASE }}
              />
            </span>
            <span className={`text-right ${i ? 'text-signal' : ''}`}>{fmt(v)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** A dark card. A soft amber light follows the cursor across it. */
export function Card({ children, className = '', id, wide }: { children: ReactNode; className?: string; id?: string; wide?: boolean }) {
  return (
    <Reveal className={wide ? 'md:col-span-2' : ''}>
      <div
        id={id}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
          e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
        }}
        className={`spot scroll-mt-24 h-full border border-line bg-card p-6 transition-colors duration-500 hover:border-amber/40 sm:p-8 ${className}`}
      >
        {children}
      </div>
    </Reveal>
  )
}

/** Details folded away until asked for. */
export function More({ label, children, open }: { label: string; children: ReactNode; open?: boolean }) {
  return (
    <details className="group mt-6 border-t border-line pt-4" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-ink/70 hover:text-ink [&::-webkit-details-marker]:hidden">
        {label}
        <span className="text-[15px] leading-none text-signal transition-transform duration-300 group-open:rotate-45" aria-hidden>
          +
        </span>
      </summary>
      <div className="pt-4">{children}</div>
    </details>
  )
}

/** A chess glyph as text, never as an emoji. */
export const Glyph = ({ g, className = '' }: { g: string; className?: string }) => (
  <span className={`leading-none text-signal ${className}`} aria-hidden>
    {g}
    {'︎'}
  </span>
)

/** A title that rises into place word by word, as in a film's chapter card. */
export function Rise({ text, className = '' }: { text: string; className?: string }) {
  const words = text.split(' ')
  return (
    <h2 className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden>
          <motion.span
            className="inline-block"
            initial={{ y: '105%' }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 1, delay: 0.1 + i * 0.07, ease: EASE }}
          >
            {w}
            {i < words.length - 1 ? '\u00a0' : ''}
          </motion.span>
        </span>
      ))}
    </h2>
  )
}

/** A section: a full-width chapter card, then its cards in two columns. */
export function Section({
  id,
  n,
  label,
  glyph,
  title,
  note,
  children,
}: {
  id: string
  n: string
  label: string
  glyph?: string
  title: string
  note?: ReactNode
  children: ReactNode
}) {
  return (
    <section id={id} className="relative z-10 scroll-mt-16 py-[14svh]">
      <div className="page">
        <div className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.18em] text-amber">
          <span>Chapter {n}</span>
          <motion.span
            className="h-px flex-1 origin-left bg-amber/40"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: EASE }}
          />
          <span className="text-mute">{label}</span>
          {glyph && <Glyph g={glyph} className="text-[18px] text-amber" />}
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <Rise text={title} className="font-serif text-[clamp(3.2rem,8.4vw,9rem)] leading-[0.92] tracking-[-0.02em] lg:col-span-9" />
          {note && (
            <Reveal className="lg:col-span-3" delay={0.3}>
              <p className="text-[15.5px] leading-relaxed text-ink/70">{note}</p>
            </Reveal>
          )}
        </div>
        <div className="mt-16 grid gap-6 md:grid-cols-2">{children}</div>
      </div>
    </section>
  )
}
