// What the field shows at each step of each AI system: one simple picture per step in
// data/portfolio.ts, in the same order, with plain labels. Where a step has a number, the
// picture draws that real count; otherwise it is a picture of the idea, never a made-up chart.
import type { ChapterId } from '../data/portfolio'
import type { Shape, Tag } from './shape'

export type Beat = (s: Shape) => Tag[] | void

// ---- small pictures, reused across scenes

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
function hand(s: Shape, count: number, cx: number, cy: number, h: number) {
  const at = (p: [number, number]) => [cx + (((p[0] - 96) / 148) * h) / s.aspect, cy + ((p[1] - 106) / 148) * h] as const
  const per = Math.floor((count * 0.75) / BONES.length)
  for (const [a, b] of BONES) {
    const [x0, y0] = at(HAND[a])
    const [x1, y1] = at(HAND[b])
    s.line(per, x0, y0, x1, y1, 0.55)
  }
  const joint = Math.floor((count * 0.25) / 21)
  HAND.forEach((p) => {
    const [x, y] = at(p)
    s.cloud(joint, x, y, 0.012, 1, true)
  })
}

function lock(s: Shape, cx: number, cy: number, size: number) {
  const r = size * 0.42
  const arc = s.part(0.12)
  for (let j = 0; j < arc; j++) {
    const a = Math.PI + (j / (arc - 1)) * Math.PI
    s.put(cx + (Math.cos(a) * r) / s.aspect, cy - size * 0.1 + Math.sin(a) * r, 0.9)
  }
  s.line(s.part(0.025), cx - r / s.aspect, cy - size * 0.1, cx - r / s.aspect, cy, 0.9)
  s.line(s.part(0.025), cx + r / s.aspect, cy - size * 0.1, cx + r / s.aspect, cy, 0.9)
  s.rect(s.part(0.36), cx - (size * 0.7) / s.aspect, cy, (size * 1.4) / s.aspect, size)
  s.cloud(s.part(0.03), cx, cy + size * 0.45, 0.03, 1, true)
}

/** A list of short rows, like ranked results or lines of a file. */
function rows(s: Shape, per: number, n: number, x0: number, y0: number, w: number, gap: number, b = 0.85, hot: number[] = []) {
  for (let r = 0; r < n; r++) {
    const len = w * (0.55 + 0.45 * Math.abs(Math.sin(r * 2.3 + x0 * 9)))
    s.line(per, x0, y0 + r * gap, x0 + len, y0 + r * gap, hot.includes(r) ? 1 : b, hot.includes(r))
  }
}

/** A node: a small glowing cluster with a label underneath. */
const node = (s: Shape, count: number, x: number, y: number, r = 0.05, hot = false) => s.cloud(count, x, y, r, 1, hot)

export const BEATS: Record<ChapterId, Beat[]> = {
  // ---------------------------------------------------------------- a chatbot that checks itself
  scrag: [
    // the problem: an answer made of sentences, one of them made up
    (s) => {
      const xs = [0.12, 0.31, 0.5, 0.69, 0.88]
      xs.forEach((x, i) => (i === 3 ? s.cloud(s.part(0.13), x, 0.48, 0.07, 1, true) : s.cloud(s.part(0.13), x, 0.48, 0.07, 0.5)))
      s.done()
      return [
        { x: 0.31, y: 0.72, t: 'true', a: 'c' },
        { x: 0.69, y: 0.72, t: 'made up', a: 'c', hot: true },
      ]
    },
    // what we built: find the right pages first
    (s) => {
      const per = s.part(0.022)
      rows(s, per, 8, 0.06, 0.2, 0.2, 0.075, 0.6)
      rows(s, per, 8, 0.36, 0.2, 0.2, 0.075, 0.6)
      rows(s, per, 6, 0.72, 0.27, 0.22, 0.075, 0.9, [0, 1])
      s.line(s.part(0.03), 0.58, 0.45, 0.7, 0.45, 0.5)
      s.done()
      return [
        { x: 0.16, y: 0.12, t: 'by words', a: 'c' },
        { x: 0.46, y: 0.12, t: 'by meaning', a: 'c' },
        { x: 0.83, y: 0.12, t: 'best pages', a: 'c', hot: true },
      ]
    },
    // how it checks: a loop
    (s) => {
      const n = s.part(0.5)
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2
        s.put(0.5 + (Math.cos(a) * 0.32) / s.aspect, 0.5 + Math.sin(a) * 0.32, 0.8)
      }
      ;[0, 1, 2, 3].forEach((k) => node(s, s.part(0.04), 0.5 + (Math.cos((k * Math.PI) / 2 - Math.PI / 2) * 0.32) / s.aspect, 0.5 + Math.sin((k * Math.PI) / 2 - Math.PI / 2) * 0.32, 0.04, true))
      s.done()
      const R = 0.32 / s.aspect
      return [
        { x: 0.5, y: 0.08, t: 'answer', a: 'c' },
        { x: 0.5 + R + 0.04, y: 0.5, t: 'check', a: 'l' },
        { x: 0.5, y: 0.92, t: 'look again', a: 'c' },
        { x: 0.5 - R - 0.04, y: 0.5, t: 'rewrite', a: 'r' },
      ]
    },
    // the result: 7 of 8 caught
    (s) => {
      for (let k = 0; k < 8; k++) s.cloud(s.part(0.05), 0.14 + k * 0.103, 0.46, 0.05, k < 7 ? 1 : 0.25, k < 7)
      s.done()
      return [{ x: 0.14, y: 0.72, t: '8 made-up answers · 7 caught', a: 'l' }]
    },
  ],

  // ---------------------------------------------------------------- AI search
  rag: [
    // the problem: many pages, one right one
    (s) => {
      for (let c = 0; c < 9; c++) s.cloud(s.part(0.09), 0.15 + ((c * 0.37) % 1) * 0.7, 0.18 + ((c * 0.61) % 1) * 0.64, 0.22, 0.6)
      s.cloud(s.part(0.04), 0.62, 0.42, 0.04, 1, true)
      s.done()
      return [{ x: 0.62, y: 0.32, t: 'the right page', a: 'c', hot: true }]
    },
    // what I built: four ways of searching
    (s) => {
      const xs = [0.14, 0.38, 0.62, 0.86]
      xs.forEach((x) => rows(s, s.part(0.02), 8, x - 0.09, 0.2, 0.18, 0.075, 0.7))
      s.done()
      return ['words', 'meaning', 'both', 'both + check'].map((t, i) => ({ x: xs[i], y: 0.86, t, a: 'c' as const }))
    },
    // what I found: both together worked best (real nDCG@10 heights)
    (s) => {
      const t = s.bars(s.part(0.6), [0.669, 0.721, 0.726, 0.696], 1, 0.12, 0.12, 0.76, 0.7, 2)
      s.done()
      return [
        { x: t[2].x, y: t[2].y - 0.06, t: 'best', a: 'c', hot: true },
        ...['words', 'meaning', 'both', 'both + check'].map((n, i) => ({ x: t[i].x, y: 0.94, t: n, a: 'c' as const })),
      ]
    },
    // the result: 15.7% → 54% answered
    (s) => {
      const t = s.bars(s.part(0.55), [15.7, 54], 100, 0.24, 0.12, 0.52, 0.7, 1)
      s.done()
      return [
        { x: t[0].x, y: t[0].y - 0.06, t: '15.7%', a: 'c' },
        { x: t[1].x, y: t[1].y - 0.06, t: '54%', a: 'c', hot: true },
        { x: t[0].x, y: 0.94, t: 'before', a: 'c' },
        { x: t[1].x, y: 0.94, t: 'now', a: 'c' },
      ]
    },
  ],

  // ---------------------------------------------------------------- sign-language calls
  isl: [
    // the problem: a signing hand
    (s) => {
      hand(s, s.part(0.5), 0.5, 0.5, 0.78)
      s.done()
      return [{ x: 0.5, y: 0.97, t: 'Indian Sign Language', a: 'c' }]
    },
    // what I built: a call in the browser
    (s) => {
      s.frame(s.part(0.2), 0.12, 0.12, 0.76, 0.76, 0.8)
      s.line(s.part(0.06), 0.12, 0.22, 0.88, 0.22, 0.6)
      ;[0.15, 0.18, 0.21].forEach((x) => s.cloud(s.part(0.008), x, 0.17, 0.012, 0.9))
      hand(s, s.part(0.4), 0.5, 0.56, 0.5)
      s.done()
      return [{ x: 0.5, y: 0.95, t: 'signs → text and speech → signs', a: 'c' }]
    },
    // how it learned: a film strip of videos
    (s) => {
      for (let f = 0; f < 5; f++) s.frame(s.part(0.07), 0.08 + f * 0.172, 0.34, 0.15, 0.3, 0.9)
      for (let p = 0; p < 22; p++) {
        s.cloud(s.part(0.006), 0.07 + p * 0.0405, 0.27, 0.012, 0.6)
        s.cloud(s.part(0.006), 0.07 + p * 0.0405, 0.71, 0.012, 0.6)
      }
      s.done()
      return [{ x: 0.5, y: 0.88, t: '4,284 videos of Deaf signers', a: 'c' }]
    },
    // the result: 79.3% on new people
    (s) => {
      s.cells(1000, 0.12, 0.16, 0.76, 0.6, 793)
      s.done()
      return [{ x: 0.12, y: 0.9, t: 'each dot 0.1% · lit = right', a: 'l' }]
    },
  ],

  // ---------------------------------------------------------------- AI assistant security
  agent: [
    // the problem: a page with a hidden instruction
    (s) => {
      s.frame(s.part(0.12), 0.08, 0.16, 0.32, 0.68, 0.7)
      rows(s, s.part(0.02), 7, 0.11, 0.24, 0.26, 0.085, 0.5, [4])
      s.line(s.part(0.06), 0.42, 0.58, 0.66, 0.5, 1, true)
      node(s, s.part(0.2), 0.78, 0.5, 0.11)
      s.done()
      return [
        { x: 0.24, y: 0.92, t: 'a web page', a: 'c' },
        { x: 0.39, y: 0.58, t: 'hidden instruction', a: 'r', hot: true },
        { x: 0.78, y: 0.82, t: 'the AI obeys', a: 'c' },
      ]
    },
    // what I found: the path to the account
    (s) => {
      node(s, s.part(0.14), 0.16, 0.5, 0.08)
      node(s, s.part(0.14), 0.5, 0.5, 0.1)
      s.frame(s.part(0.06), 0.42, 0.18, 0.16, 0.14, 0.8)
      s.line(s.part(0.1), 0.2, 0.5, 0.88, 0.5, 1, true)
      node(s, s.part(0.1), 0.88, 0.5, 0.08, true)
      s.done()
      return [
        { x: 0.16, y: 0.72, t: 'bad page', a: 'c' },
        { x: 0.5, y: 0.72, t: 'AI reads the keys', a: 'c' },
        { x: 0.88, y: 0.72, t: 'account taken', a: 'c', hot: true },
      ]
    },
    // what I fixed: locked
    (s) => {
      lock(s, 0.5, 0.42, 0.34)
      s.done()
      return [{ x: 0.5, y: 0.9, t: 'locked · tested', a: 'c' }]
    },
    // the result: 6 problems, 2 serious
    (s) => {
      const lv = [1, 1, 0.7, 0.35, 0.35, 0.35]
      const xs = lv.map((_, i) => 0.1 + i * 0.16)
      lv.forEach((b, i) => s.cloud(s.part(0.1), xs[i], 0.46, i < 2 ? 0.1 : i < 3 ? 0.08 : 0.06, b, i < 2))
      s.done()
      return ['serious', 'serious', 'medium', 'minor', 'minor', 'minor'].map((t, i) => ({ x: xs[i], y: 0.76, t, a: 'c' as const, hot: i < 2 }))
    },
  ],

  // ---------------------------------------------------------------- an AI that watches itself
  sentinel: [
    // the problem: the world moved
    (s) => {
      const bell = (u: number, m: number) => Math.exp(-((u - m) ** 2) / 0.02)
      const n = s.part(0.3)
      for (let j = 0; j < n; j++) {
        const u = (j % 60) / 59
        s.put(0.1 + u * 0.8, 0.8 - bell(u, 0.38) * 0.6 * (j / n), 0.5)
      }
      for (let j = 0; j < n; j++) {
        const u = (j % 60) / 59
        s.put(0.1 + u * 0.8, 0.8 - bell(u, 0.6) * 0.6 * (j / n), 1, (j * 7) % 9 === 0)
      }
      s.line(s.part(0.05), 0.08, 0.82, 0.92, 0.82, 0.3)
      s.done()
      return [
        { x: 0.3, y: 0.12, t: 'what it learned', a: 'c' },
        { x: 0.72, y: 0.12, t: 'what it sees now', a: 'c', hot: true },
      ]
    },
    // what I built: live charts
    (s) => {
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 4; c++) {
          const x = 0.1 + c * 0.205
          const y = 0.12 + r * 0.2
          s.frame(s.part(0.012), x, y, 0.18, 0.16, 0.45)
          s.plot(s.part(0.018), (u) => 0.5 + 0.35 * Math.sin(u * 6 + r * 1.7 + c), x + 0.01, y + 0.02, 0.16, 0.12, 1)
        }
      s.done()
      return [{ x: 0.5, y: 0.96, t: '16 live charts', a: 'c' }]
    },
    // how it fixes itself: a new version, tested
    (s) => {
      node(s, s.part(0.14), 0.2, 0.5, 0.09)
      s.line(s.part(0.05), 0.26, 0.5, 0.52, 0.5, 0.5)
      s.line(s.part(0.08), 0.56, 0.22, 0.56, 0.78, 1, true)
      s.line(s.part(0.05), 0.6, 0.5, 0.78, 0.5, 0.5)
      node(s, s.part(0.14), 0.84, 0.5, 0.09)
      s.done()
      return [
        { x: 0.2, y: 0.72, t: 'new version', a: 'c' },
        { x: 0.56, y: 0.14, t: 'test', a: 'c', hot: true },
        { x: 0.84, y: 0.72, t: 'only if better', a: 'c' },
      ]
    },
    // the result: swapped in live
    (s) => {
      for (let k = 0; k < 3; k++) s.frame(s.part(0.07), 0.2 + k * 0.05, 0.24 + k * 0.08, 0.3, 0.3, k === 2 ? 1 : 0.45)
      s.line(s.part(0.05), 0.62, 0.55, 0.74, 0.55, 0.6)
      node(s, s.part(0.14), 0.82, 0.55, 0.08, true)
      s.done()
      return [
        { x: 0.38, y: 0.86, t: 'saved versions', a: 'c' },
        { x: 0.82, y: 0.78, t: 'live, no restart', a: 'c', hot: true },
      ]
    },
  ],
}
