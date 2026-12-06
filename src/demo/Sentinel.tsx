// ML Sentinel at work: live charts while the fraud model serves, the incoming data drifts,
// an alert fires, a new model is trained and tested, and the better one goes live.
import { motion } from 'framer-motion'
import { motionOK } from '../lib/scroll'
import { At, BAD, OK } from './kit'
import type { Demo } from './types'
import type { ReactNode } from 'react'

// periodic every 48 points, so the scrolling line loops without a seam
const TAU = Math.PI * 2
const wave = (seed: number, n = 48, amp = 0.3) =>
  Array.from({ length: n }, (_, i) => 0.5 + amp * Math.sin((i * TAU * 3) / 48 + seed) * Math.cos((i * TAU) / 48 + seed * 2))

function Spark({ seed, color = '#FF8A3D' }: { seed: number; color?: string }) {
  const pts = wave(seed, 96)
  const d = pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i / 47) * 100} ${(1 - v) * 40}`).join(' ')
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-full w-full overflow-hidden">
      <motion.path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={1.2}
        vectorEffect="non-scaling-stroke"
        animate={motionOK ? { x: [0, -100] } : undefined}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
      />
    </svg>
  )
}

function Panel({ title, children, alert = false }: { title: string; children: ReactNode; alert?: boolean }) {
  return (
    <div className="flex flex-col rounded-lg border p-3 transition-colors duration-500" style={{ borderColor: alert ? 'rgba(255,107,94,0.6)' : 'rgba(242,239,233,0.1)' }}>
      <p className="mb-2 text-[10px] uppercase tracking-[0.14em] text-mute">{title}</p>
      <div className="relative flex-1">{children}</div>
    </div>
  )
}

function View({ f }: { f: number }) {
  // the drift line: flat, then it climbs past the limit
  const level = [0.18, 0.42, 0.72, 0.72, 0.72, 0.2][f] ?? 0.2
  const drift = Array.from({ length: 30 }, (_, i) => {
    const k = i / 29
    const rise = f >= 1 && f <= 4 ? Math.max(0, k - 0.45) * 2 * level : 0
    return 0.12 + rise + 0.03 * Math.sin(i * 1.3)
  })
  const d = drift.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i / 29) * 100} ${(1 - Math.min(0.95, v)) * 40}`).join(' ')
  const alert = f >= 2 && f <= 4
  return (
    <div className="grid h-full grid-cols-2 grid-rows-[1fr_1fr_auto] gap-3 p-4 sm:p-5">
      <Panel title="predictions / minute">
        <Spark seed={1} />
      </Panel>
      <Panel title="fraud score">
        <div className="flex h-full items-end gap-[3px]">
          {[30, 52, 70, 64, 44, 28, 16, 10, 6, 4, 3, 8].map((h, i) => (
            <motion.span
              key={i}
              className={`flex-1 rounded-t-sm ${i >= 10 ? 'bg-[#FF6B5E]' : 'bg-amber/70'}`}
              animate={motionOK ? { height: [`${h}%`, `${Math.max(3, h * 0.8)}%`, `${h}%`] } : { height: `${h}%` }}
              transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.1 }}
            />
          ))}
        </div>
      </Panel>
      <Panel title="data drift" alert={alert}>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-full w-full">
          <line x1="0" x2="100" y1={40 * (1 - 0.45)} y2={40 * (1 - 0.45)} stroke={BAD} strokeOpacity={0.6} strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
          <path d={d} style={{ transition: 'd 0.9s ease' }} fill="none" stroke={alert ? BAD : '#FF8A3D'} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="absolute right-0 top-0 text-[9.5px] uppercase tracking-[0.12em]" style={{ color: BAD, opacity: 0.7 }}>
          limit
        </span>
      </Panel>
      <Panel title="model in service">
        <div className="flex h-full flex-col justify-center gap-1.5">
          <p className="text-[15px] text-ink">{f >= 5 ? 'model B' : 'model A'}</p>
          <p className="text-[10.5px]" style={{ color: f >= 5 ? OK : alert ? BAD : OK }}>
            {f >= 5 ? '● live · swapped in, no restart' : alert ? '● data has changed' : '● live · healthy'}
          </p>
        </div>
      </Panel>

      {/* what the system is doing */}
      <div className="col-span-2 min-h-[4.6rem] rounded-lg border border-ink/10 p-3">
        <At f={f} at={0} until={2} className="text-ink/60">
          <span className="text-amber">›</span> serving the fraud model · logging every prediction
        </At>
        <At f={f} at={2} until={3}>
          <span style={{ color: BAD }}>⚠ drift alert: new data no longer looks like the training data</span>
        </At>
        <At f={f} at={3} until={4}>
          <p className="mb-2 text-ink/70">
            <span className="text-amber">›</span> training a new model on fresh data…
          </p>
          <div className="h-1.5 rounded bg-ink/[0.06]">
            <motion.div className="h-1.5 rounded bg-amber" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 2.1, ease: 'easeInOut' }} />
          </div>
        </At>
        <At f={f} at={4} until={5}>
          <span className="text-amber">›</span> quality gate: is the new model better than the live one? <span style={{ color: OK }}>✓ yes</span>
        </At>
        <At f={f} at={5}>
          <span style={{ color: OK }}>✓</span> <span className="text-ink/70">model B is live. Nobody restarted anything.</span>
        </At>
      </div>
    </div>
  )
}

export const sentinel: Demo = {
  title: 'ml-sentinel · dashboard',
  note: 'Example run · the real dashboard has 16 live panels',
  flow: ['predict', 'watch', 'drift alert', 'retrain', 'test', 'swap'],
  frames: [2200, 1700, 1900, 2400, 1900, 3200],
  stage: [1, 1, 2, 3, 4, 5],
  View,
}
