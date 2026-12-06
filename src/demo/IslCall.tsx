// ISL Call at work: the hands are tracked as points, the sign becomes text and a voice, and
// the hearing caller's speech comes back as sign clips. All of it runs in the browser.
import { motion } from 'framer-motion'
import { motionOK } from '../lib/scroll'
import { At, Type } from './kit'
import type { Demo } from './types'
import type { ReactNode } from 'react'

// the 21 MediaPipe hand landmarks of an open hand, and the bones between them
const HAND: [number, number][] = [
  [100, 180], [75, 165], [58, 145], [48, 125], [40, 108],
  [78, 110], [74, 82], [72, 62], [70, 44],
  [98, 106], [98, 74], [98, 52], [98, 32],
  [117, 110], [120, 82], [122, 62], [124, 46],
  [134, 118], [142, 98], [147, 84], [151, 70],
]
const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
]

function Hand() {
  return (
    <motion.g
      style={{ transformOrigin: '100px 180px', transformBox: 'view-box' }}
      animate={motionOK ? { x: [0, 26, 52, 26, 0], y: [0, -10, 6, 12, 0], rotate: [-8, 4, 14, 2, -8] } : undefined}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      {BONES.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={HAND[a][0]} y1={HAND[a][1]} x2={HAND[b][0]} y2={HAND[b][1]} stroke="#FF8A3D" strokeOpacity={0.55} strokeWidth={1.6} />
      ))}
      {HAND.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 3.4 : 2.6} fill="#FFD2AE" />
      ))}
    </motion.g>
  )
}

function Tile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-ink/10 bg-[#141110]">
      {children}
      <span className="absolute bottom-2 left-2 rounded bg-black/50 px-1.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-ink/70">{label}</span>
    </div>
  )
}

function View({ f }: { f: number }) {
  const speaking = f === 3
  return (
    <div className="flex h-full flex-col gap-3 p-4 sm:p-5">
      <div className="grid h-[58%] grid-cols-2 gap-3">
        <Tile label="Deaf caller · signing">
          <svg viewBox="0 0 220 220" className="absolute inset-0 h-full w-full">
            {/* head and shoulders */}
            <circle cx="110" cy="70" r="30" fill="none" stroke="rgba(242,239,233,0.12)" />
            <path d="M40 220 C 45 140, 175 140, 180 220" fill="none" stroke="rgba(242,239,233,0.12)" />
            <g transform="translate(20 0) scale(0.95)">
              <Hand />
            </g>
          </svg>
          <span className="absolute right-2 top-2 text-[10px] uppercase tracking-[0.12em] text-amber">21 points / hand</span>
          <At f={f} at={4} className="absolute inset-x-2 top-2 flex gap-1.5">
            {['SEE YOU', 'TOMORROW'].map((w) => (
              <span key={w} className="rounded border border-amber/50 bg-black/60 px-1.5 py-0.5 text-[10px] text-amber">
                ▶ {w}
              </span>
            ))}
          </At>
        </Tile>
        <Tile label="Hearing caller · speaking">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-ink/15 font-sans text-[15px] text-ink/60">RK</div>
            <div className="flex h-8 items-center gap-[3px]">
              {Array.from({ length: 16 }, (_, i) => (
                <motion.span
                  key={i}
                  className="w-[3px] rounded-full bg-ink/40"
                  animate={speaking && motionOK ? { height: [4, 8 + ((i * 7) % 20), 5, 10 + ((i * 5) % 16), 4] } : { height: 4 }}
                  transition={{ duration: 0.9, repeat: speaking ? Infinity : 0, delay: i * 0.04 }}
                />
              ))}
            </div>
          </div>
          <At f={f} at={2} until={3} className="absolute inset-x-3 top-3 rounded border border-ink/15 bg-black/60 px-2 py-1.5 text-[11px] text-ink">
            🔊 “Thank you”
          </At>
        </Tile>
      </div>

      {/* what the model is doing */}
      <div className="flex flex-1 flex-col justify-center gap-2 rounded-lg border border-ink/10 p-3.5">
        <At f={f} at={0} until={1} className="text-mute">
          reading hand and body points, frame by frame…
        </At>
        <At f={f} at={1} until={3}>
          <p className="mb-2 text-[10.5px] uppercase tracking-[0.14em] text-mute">sign recognised</p>
          {[
            ['THANK YOU', 92],
            ['PLEASE', 22],
            ['GOOD', 10],
          ].map(([w, v], i) => (
            <div key={w} className="mb-1 grid grid-cols-[6.5rem_1fr] items-center gap-2">
              <span className={i === 0 ? 'text-amber' : 'text-ink/45'}>{w}</span>
              <motion.span className={`h-1.5 rounded ${i === 0 ? 'bg-amber' : 'bg-ink/20'}`} initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.8 }} />
            </div>
          ))}
        </At>
        <At f={f} at={3}>
          <p className="mb-1 text-[10.5px] uppercase tracking-[0.14em] text-mute">speech → text → sign clips</p>
          <p className="font-sans text-[14px] text-ink">
            <Type text="“See you tomorrow.”" cps={22} />
          </p>
        </At>
        <At f={f} at={5} className="text-[10.5px] uppercase tracking-[0.14em] text-amber">
          on the device · no video leaves the browser
        </At>
      </div>
    </div>
  )
}

export const islCall: Demo = {
  title: 'isl-call · video call',
  note: 'Example call · real result: 79.3% right on signers it never saw',
  flow: ['camera', 'hand points', 'sign → text', 'speech → sign'],
  frames: [2000, 2200, 1700, 2400, 2200, 2600],
  stage: [1, 2, 2, 3, 3, 3],
  View,
}
