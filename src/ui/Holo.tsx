// A small hologram panel at the top of each project card, carrying the opening's look into
// the page. Each one is drawn in SVG from what the project really does; every count shown
// is the real one from the project.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useInView } from 'framer-motion'

const AMBER = '#FF8A3D'

/** Time in seconds, ticking only while the panel is on screen. */
function useClock(on: boolean) {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      setT((v) => v + Math.min(0.1, (now - last) / 1000))
      last = now
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [on])
  return t
}

function Panel({ code, fact, children }: { code: string; fact: string; children: (t: number) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const on = useInView(ref, { margin: '-40px' })
  const t = useClock(on)
  return (
    <div ref={ref} className="holo relative -mx-6 -mt-6 mb-7 overflow-hidden bg-[#0B0A09] sm:-mx-8 sm:-mt-8">
      <div className="flex items-center justify-between px-5 pt-4 font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: AMBER }}>
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
          {code}
        </span>
        <span className="opacity-70">{fact}</span>
      </div>
      <svg viewBox="0 0 400 170" className="block h-auto w-full" style={{ filter: `drop-shadow(0 0 6px ${AMBER}88)` }} aria-hidden>
        {children(t)}
      </svg>
    </div>
  )
}

// ---- ISL Call: the 21 MediaPipe hand landmarks, moving between an open hand and a closed one
type P = [number, number]
const OPEN: P[] = [
  [100, 180], [75, 165], [58, 145], [48, 125], [40, 108],
  [78, 110], [74, 82], [72, 62], [70, 44],
  [98, 106], [98, 74], [98, 52], [98, 32],
  [117, 110], [120, 82], [122, 62], [124, 46],
  [134, 118], [142, 98], [147, 84], [151, 70],
]
const CLOSED: P[] = [
  [100, 180], [75, 165], [62, 142], [66, 124], [82, 120],
  [78, 110], [74, 92], [84, 104], [88, 114],
  [98, 106], [98, 88], [104, 104], [106, 116],
  [117, 110], [119, 92], [122, 106], [122, 116],
  [134, 118], [140, 108], [138, 118], [134, 124],
]
const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
]
const FINGER = (i: number) => (i === 0 ? 0 : Math.floor((i - 1) / 4) + 1)

function Hand() {
  return (
    <Panel code="ISL_CALL · hand tracking" fact="21 landmarks / frame">
      {(t) => {
        const pts = OPEN.map((o, i) => {
          const k = (Math.sin(t * 1.6 - FINGER(i) * 0.45) + 1) / 2
          const e = k * k * (3 - 2 * k)
          return [o[0] + (CLOSED[i][0] - o[0]) * e, o[1] + (CLOSED[i][1] - o[1]) * e] as P
        })
        return (
          <g transform="translate(100 -12) scale(0.95)">
            {[0.25, 0.5, 0.75].map((y) => (
              <line key={y} x1={-100} x2={300} y1={y * 200} y2={y * 200} stroke={AMBER} strokeOpacity={0.08} />
            ))}
            {BONES.map(([a, b]) => (
              <line key={`${a}-${b}`} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={AMBER} strokeWidth={1.4} strokeOpacity={0.8} />
            ))}
            {pts.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r={i % 4 === 0 ? 3.2 : 2.4} fill="#FFD2AE" />
            ))}
            <text x={175} y={60} fill={AMBER} fontSize={9} className="font-mono" opacity={0.7}>
              sign → text → speech
            </text>
            <text x={175} y={76} fill={AMBER} fontSize={9} className="font-mono" opacity={0.45}>
              262 signs known
            </text>
          </g>
        )
      }}
    </Panel>
  )
}

// ---- Medical: five datasets merge, duplicates fall away, one calibrated model is left
function Funnel() {
  const stages = ['5 datasets', '−7,368 duplicates', '10,895 cases', '33 diseases', 'ECE 1.02%']
  return (
    <Panel code="MEDICAL_AI · pipeline" fact="isotonic calibration">
      {(t) => (
        <g>
          {stages.map((s, i) => {
            const x = 30 + i * 85
            const h = 110 - i * 16
            return (
              <g key={s}>
                <rect x={x - 22} y={85 - h / 2} width={44} height={h} fill="none" stroke={AMBER} strokeOpacity={i === 4 ? 0.95 : 0.4} />
                <text x={x} y={150} textAnchor="middle" fill={i === 4 ? '#FFD2AE' : AMBER} fontSize={9} className="font-mono" opacity={0.85}>
                  {s}
                </text>
              </g>
            )
          })}
          {Array.from({ length: 36 }, (_, k) => {
            const p = (t * 0.22 + k / 36) % 1
            const x = 8 + p * 360
            const stage = Math.min(4, Math.floor((x - 8) / 85))
            // the duplicates drop out after the second stage
            if (k % 3 === 0 && x > 140) return null
            const spread = 50 - stage * 9
            const y = 85 + Math.sin(k * 12.9) * spread * (1 - p * 0.5)
            return <circle key={k} cx={x} cy={y} r={1.8} fill="#FFD2AE" opacity={0.85} />
          })}
        </g>
      )}
    </Panel>
  )
}

// ---- RAG: passages as points, a question arrives, the nearest are pulled in and reordered
const DOCS: P[] = Array.from({ length: 70 }, (_, i) => [30 + ((Math.sin(i * 91.7) + 1) / 2) * 340, 20 + ((Math.sin(i * 37.3) + 1) / 2) * 130])
function Retrieval() {
  const q: P = [215, 82]
  const near = DOCS.map((d, i) => [Math.hypot(d[0] - q[0], d[1] - q[1]), i]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((x) => x[1])
  return (
    <Panel code="RETRIEVAL · hybrid search + rerank" fact="nDCG@10 0.669 → 0.726">
      {(t) => {
        const c = (t * 0.35) % 1
        const reach = Math.min(1, c * 2.2)
        return (
          <g>
            {DOCS.map((d, i) => (
              <circle key={i} cx={d[0]} cy={d[1]} r={near.includes(i) ? 3 : 1.8} fill={near.includes(i) && reach > 0.6 ? '#FFD2AE' : AMBER} opacity={near.includes(i) ? 0.95 : 0.35} />
            ))}
            {near.map((i, k) => (
              <line key={i} x1={q[0]} y1={q[1]} x2={q[0] + (DOCS[i][0] - q[0]) * reach} y2={q[1] + (DOCS[i][1] - q[1]) * reach} stroke={AMBER} strokeOpacity={0.6 - k * 0.08} />
            ))}
            <circle cx={q[0]} cy={q[1]} r={5 + Math.sin(t * 4) * 1.2} fill="none" stroke="#FFD2AE" strokeWidth={1.4} />
            <text x={q[0] + 10} y={q[1] - 9} fill="#FFD2AE" fontSize={9} className="font-mono">
              question
            </text>
          </g>
        )
      }}
    </Panel>
  )
}

// ---- leakcheck: 100 test rows; the ones already in the training file light up
function Overlap() {
  return (
    <Panel code="LEAKCHECK · train / test overlap" fact="69.6% of test rows in train">
      {(t) => {
        const lit = Math.min(70, Math.floor(((t * 0.4) % 1.4) * 70))
        return (
          <g>
            {Array.from({ length: 100 }, (_, i) => {
              const x = 40 + (i % 20) * 16
              const y = 28 + Math.floor(i / 20) * 22
              // the same fixed rows each time, so it reads as one dataset
              const order = (i * 37) % 100
              const dup = order < 70
              const on = dup && order < lit
              return <rect key={i} x={x} y={y} width={11} height={14} fill={on ? AMBER : 'none'} fillOpacity={on ? 0.75 : 0} stroke={AMBER} strokeOpacity={on ? 0.9 : 0.3} />
            })}
            <text x={40} y={152} fill={AMBER} fontSize={9} className="font-mono" opacity={0.7}>
              each square ≈ 1% of the test file
            </text>
          </g>
        )
      }}
    </Panel>
  )
}

// ---- fraud: 111 normal accounts to every fraud case; one point in 112 is the fraud
function Imbalance() {
  return (
    <Panel code="FRAUD_SCAN · class balance" fact="111 : 1 normal to fraud">
      {(t) => (
        <g>
          {Array.from({ length: 112 }, (_, i) => {
            const x = 30 + (i % 28) * 12.5
            const y = 30 + Math.floor(i / 28) * 26
            const fraud = i === 75
            return fraud ? (
              <g key={i}>
                <circle cx={x} cy={y} r={4} fill="#FFD2AE" />
                <circle cx={x} cy={y} r={6 + ((t * 14) % 14)} fill="none" stroke={AMBER} strokeOpacity={1 - ((t * 14) % 14) / 14} />
              </g>
            ) : (
              <circle key={i} cx={x} cy={y} r={2} fill={AMBER} opacity={0.35} />
            )
          })}
          <text x={30} y={150} fill={AMBER} fontSize={9} className="font-mono" opacity={0.7}>
            find the one, without a leaky column
          </text>
        </g>
      )}
    </Panel>
  )
}

export const HOLO: Record<string, () => JSX.Element> = {
  isl: Hand,
  medical: Funnel,
  rag: Retrieval,
  leak: Overlap,
  fraud: Imbalance,
}
