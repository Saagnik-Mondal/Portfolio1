import { motion } from 'framer-motion'
import { heroStats, profile } from '../data/portfolio'
import { ArrowUpRight, GitHubIcon, LinkedInIcon } from './ui'

const EASE = [0.22, 1, 0.36, 1] as const
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
})

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="hero-glow pointer-events-none absolute -top-40 left-1/2 h-[560px] w-[900px] -translate-x-1/2" aria-hidden />

      <div className="page relative pb-16 pt-16 sm:pb-24 sm:pt-24">
        <motion.div {...rise(0)} className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1.5 text-xs text-muted backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-live opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-live" />
            </span>
            {profile.status}
          </span>
          <span className="font-mono text-xs text-faint">{profile.tagline}</span>
        </motion.div>

        <motion.p {...rise(0.08)} className="mt-10 text-lg font-medium text-muted">
          {profile.name} <span className="text-faint">·</span> {profile.role}
        </motion.p>

        <motion.h1
          {...rise(0.14)}
          className="mt-3 max-w-4xl text-[2.6rem] font-semibold leading-[1.04] tracking-tightest sm:text-6xl lg:text-7xl"
        >
          I build machine-learning systems,{' '}
          <span className="font-serif font-normal italic tracking-normal text-accent">and check that their numbers hold up.</span>
        </motion.h1>

        <motion.p {...rise(0.22)} className="mt-7 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          Final-year computer science student. I built a real-time Indian Sign Language video-call app, led a
          calibrated medical-diagnosis paper, and write tools that catch data leakage before it fakes a result.
        </motion.p>

        <motion.div {...rise(0.3)} className="mt-9 flex flex-wrap items-center gap-3">
          <a href="#work" className="btn-primary">
            See my work
            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
              <path d="M8 3v10M4 9l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <a href={profile.github} target="_blank" rel="noreferrer" className="btn-ghost">
            <GitHubIcon /> GitHub <ArrowUpRight />
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="btn-ghost">
            <LinkedInIcon /> LinkedIn <ArrowUpRight />
          </a>
        </motion.div>

        <motion.dl
          {...rise(0.4)}
          className="mt-16 grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-line/60 sm:mt-20 lg:grid-cols-4"
          style={{ gap: '1px' }}
        >
          {heroStats.map((s) => (
            <div key={s.label} className="flex flex-col gap-2 bg-surface p-5 sm:p-6">
              <dt className="order-2 text-[13px] leading-snug text-muted">{s.label}</dt>
              <dd className="order-1 text-3xl font-semibold tracking-tight sm:text-4xl">{s.value}</dd>
              <dd className="order-3 mt-auto pt-2 font-mono text-[11px] uppercase tracking-wider text-faint">{s.source}</dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  )
}
