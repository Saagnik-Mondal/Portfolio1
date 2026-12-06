// ISL Call, used by a person: they join the call and turn on sign reading. The model finds 21
// points on each hand and suggests a sign; it never sends on its own, so the person taps the
// suggestion to confirm it, and it is spoken aloud. Then the hearing caller speaks, and their
// words come back as sign clips. Everything runs in the browser.
import { useState } from 'react'
import { motion } from 'framer-motion'
import { motionOK } from '../lib/scroll'
import { step } from './director'
import { Btn, OK, Scene, Thinking } from './kit'
import type { Demo } from './types'

// the 21 MediaPipe hand points of an open hand, and the bones between them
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

function Hand({ points }: { points: boolean }) {
  return (
    <motion.g
      style={{ transformOrigin: '100px 180px', transformBox: 'view-box' }}
      animate={motionOK ? { x: [0, 22, 44, 22, 0], y: [0, -8, 5, 10, 0], rotate: [-8, 4, 12, 2, -8] } : undefined}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* the hand as the camera sees it */}
      <path d="M100 186 C70 184 46 160 38 108 L46 104 C56 128 64 134 72 120 L68 44 L76 42 L84 104 L94 30 L103 30 L104 104 L118 44 L127 46 L120 108 L146 66 L154 70 L136 124 C132 160 124 184 100 186 Z" fill="#E9C9AE" opacity={points ? 0.45 : 0.9} />
      {points && (
        <>
          {BONES.map(([a, b]) => (
            <line key={`${a}-${b}`} x1={HAND[a][0]} y1={HAND[a][1]} x2={HAND[b][0]} y2={HAND[b][1]} stroke="#E0701F" strokeOpacity={0.8} strokeWidth={1.6} />
          ))}
          {HAND.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 3.4 : 2.6} fill="#fff" stroke="#E0701F" strokeWidth={1.2} />
          ))}
        </>
      )}
    </motion.g>
  )
}

type S = { joined: boolean; reading: boolean; guess: boolean; sent: boolean; speaking: boolean; heard: string; clips: number }
const START: S = { joined: false, reading: false, guess: false, sent: false, speaking: false, heard: '', clips: 0 }
const HEARD = ['See', 'you', 'tomorrow.']

function App({ onEnd }: { onEnd: () => void }) {
  const [s, setS] = useState(START)
  const set = (p: Partial<S> | ((s: S) => Partial<S>)) => setS((o) => ({ ...o, ...(typeof p === 'function' ? p(o) : p) }))

  const steps = [
    step('Join the call', async (d) => {
      await d.click('join')
      await d.wait(900)
    }),
    step('Turn on sign reading', async (d) => {
      await d.click('read')
      await d.wait(700)
    }),
    step('It finds 21 points on each hand, in the browser', async (d) => {
      await d.point('cam')
      await d.wait(1800)
      await d.act(() => set({ guess: true }))
      await d.wait(600)
    }),
    step('It only suggests. You tap to confirm', async (d) => {
      await d.click('confirm')
      await d.wait(1600)
    }),
    step('The other person speaks', async (d) => {
      await d.act(() => set({ speaking: true }))
      for (let i = 0; i < HEARD.length; i++) {
        await d.wait(420 + i * 90)
        await d.act(() => set({ heard: HEARD.slice(0, i + 1).join(' ') }))
      }
      await d.wait(500)
      await d.act(() => set({ speaking: false }))
    }),
    step('Their words come back as signing clips', async (d) => {
      await d.act(() => set({ clips: 1 }))
      await d.wait(700)
      await d.act(() => set({ clips: 2 }))
      await d.wait(600)
      await d.point('local')
      await d.wait(1800)
    }),
  ]

  return (
    <Scene steps={steps} onEnd={onEnd}>
      {!s.joined ? (
        <div className="flex h-full flex-col items-center justify-center gap-4 pb-16">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-ink/[0.06] text-[15px] text-ink/60">RK</div>
          <p className="text-ink/70">Call with Riya K.</p>
          <Btn sc="join" primary onClick={() => set({ joined: true })}>
            Join call
          </Btn>
        </div>
      ) : (
        <div className="sc-appear flex h-full flex-col gap-3 p-4 pb-16 sm:p-5 sm:pb-16">
          <div className="grid flex-1 grid-cols-2 gap-3">
            {/* the Deaf caller, signing */}
            <div data-sc="cam" className="relative overflow-hidden rounded-lg bg-[#EFE6DC]">
              <svg viewBox="0 0 220 220" className="absolute inset-0 h-full w-full">
                <circle cx="110" cy="70" r="30" fill="#E2D3C4" />
                <path d="M40 220 C 45 140, 175 140, 180 220" fill="#E2D3C4" />
                <g transform="translate(20 0) scale(0.95)">
                  <Hand points={s.reading} />
                </g>
              </svg>
              {s.reading && <span className="sc-appear absolute right-2 top-2 rounded bg-white/85 px-1.5 py-0.5 font-mono text-[10px] text-ink/70">21 points / hand</span>}
              {s.clips > 0 && (
                <div className="absolute inset-x-2 top-2 flex gap-1.5">
                  {['SEE YOU', 'TOMORROW'].slice(0, s.clips).map((w) => (
                    <span key={w} className="sc-appear rounded bg-ink px-1.5 py-0.5 font-mono text-[10px] text-paper">
                      ▶ {w}
                    </span>
                  ))}
                </div>
              )}
              <span className="absolute bottom-2 left-2 rounded bg-white/85 px-1.5 py-0.5 text-[10.5px] text-ink/70">You · signing</span>
            </div>
            {/* the hearing caller */}
            <div className="relative overflow-hidden rounded-lg bg-[#E8ECF3]">
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-white/70 text-[14px] text-ink/60">RK</div>
                <div className="flex h-7 items-center gap-[3px]">
                  {Array.from({ length: 14 }, (_, i) => (
                    <motion.span
                      key={i}
                      className="w-[3px] rounded-full bg-ink/35"
                      animate={s.speaking && motionOK ? { height: [4, 8 + ((i * 7) % 18), 5, 10 + ((i * 5) % 14), 4] } : { height: 4 }}
                      transition={{ duration: 0.9, repeat: s.speaking ? Infinity : 0, delay: i * 0.04 }}
                    />
                  ))}
                </div>
              </div>
              {s.sent && (
                <span className="sc-appear absolute inset-x-2 top-2 rounded bg-white/90 px-2 py-1 text-[11.5px] text-ink/80">
                  🔊 heard: “Thank you”
                </span>
              )}
              <span className="absolute bottom-2 left-2 rounded bg-white/85 px-1.5 py-0.5 text-[10.5px] text-ink/70">Riya · speaking</span>
            </div>
          </div>

          {/* captions and the suggestion */}
          <div className="min-h-[5.5rem] space-y-2 rounded-lg border border-ink/10 bg-white p-3">
            {s.reading && !s.guess && <Thinking words={['Reading the hands']} />}
            {s.guess && !s.sent && (
              <div className="sc-appear flex items-center gap-2">
                <span className="text-[12px] text-ink/50">Suggested sign:</span>
                <Btn sc="confirm" onClick={() => set({ sent: true })} className="h-7 border-ink/30 px-2.5">
                  THANK YOU <span style={{ color: OK }}>✓</span>
                </Btn>
                <span className="text-[11.5px] text-ink/40">also: PLEASE, GOOD</span>
              </div>
            )}
            {s.sent && (
              <p className="sc-appear text-[12.5px]">
                <span className="text-ink/45">You:</span> Thank you
              </p>
            )}
            {s.heard && (
              <p className="text-[12.5px]">
                <span className="text-ink/45">Riya:</span> {s.heard}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Btn sc="read" onClick={() => set({ reading: true })} className={s.reading ? 'border-ink/40 bg-ink/[0.05] text-ink' : ''}>
              <span className={`h-1.5 w-1.5 rounded-full ${s.reading ? 'bg-[#2E9B5F]' : 'bg-ink/25'}`} />
              Sign reading {s.reading ? 'on' : 'off'}
            </Btn>
            <span data-sc="local" className="ml-auto font-mono text-[10px] uppercase tracking-[0.1em] text-ink/45">
              on this device · video not uploaded
            </span>
          </div>
        </div>
      )}
    </Scene>
  )
}

export const islCall: Demo = {
  title: 'isl call',
  note: 'Example call · real result: 79.3% right on signers it never saw',
  App,
}
