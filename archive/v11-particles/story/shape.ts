// Shapes for the field, built point by point. Coordinates are 0..1 across the stage box,
// y downwards. The box is `aspect` times wider than it is tall, so a round shape of radius r
// (in heights) is r / aspect wide.

export const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const gauss = (i: number, k: number) => Math.sqrt(-2 * Math.log(Math.max(1e-6, rnd(i, k)))) * Math.cos(2 * Math.PI * rnd(i, k + 1))

/** A label placed on the stage, in box units. */
export type Tag = { x: number; y: number; t: string; a?: 'l' | 'c' | 'r'; hot?: boolean }

export class Shape {
  x: Float32Array
  y: Float32Array
  b: Float32Array
  hot: Uint8Array
  i = 0
  constructor(
    readonly n: number,
    readonly aspect: number,
  ) {
    this.x = new Float32Array(n).fill(NaN)
    this.y = new Float32Array(n).fill(NaN)
    this.b = new Float32Array(n)
    this.hot = new Uint8Array(n)
  }
  get left() {
    return this.n - this.i
  }
  /** Scale a count meant for the desktop field (2,200 points) to this one. */
  part(f: number) {
    return Math.max(1, Math.round(this.n * f))
  }
  put(x: number, y: number, b = 1, hot = false) {
    if (this.i >= this.n) return
    this.x[this.i] = x
    this.y[this.i] = y
    this.b[this.i] = b
    this.hot[this.i] = hot ? 1 : 0
    this.i++
  }

  cloud(count: number, cx: number, cy: number, r: number, b = 1, hot = false) {
    const s = this.i
    for (let j = 0; j < count; j++) this.put(cx + (gauss(s + j, 1) * r * 0.5) / this.aspect, cy + gauss(s + j, 3) * r * 0.5, b, hot)
  }

  rect(count: number, x0: number, y0: number, w: number, h: number, b = 1) {
    const s = this.i
    for (let j = 0; j < count; j++) this.put(x0 + rnd(s + j, 5) * w, y0 + rnd(s + j, 6) * h, b)
  }

  /** count points on an even grid filling the rectangle. */
  matrix(count: number, x0: number, y0: number, w: number, h: number, b = 1) {
    const cols = Math.max(1, Math.round(Math.sqrt((count * w * this.aspect) / h)))
    const rows = Math.ceil(count / cols)
    for (let j = 0; j < count; j++) {
      const c = j % cols
      const r = Math.floor(j / cols)
      this.put(x0 + (cols > 1 ? (c / (cols - 1)) * w : w / 2), y0 + (rows > 1 ? (r / (rows - 1)) * h : h / 2), b)
    }
  }

  /**
   * One point per cell. `lit` cells (a fixed, scattered choice) are bright, the rest dim;
   * cells listed in `hot` glow white.
   */
  cells(count: number, x0: number, y0: number, w: number, h: number, lit: number, hot: number[] = [], dim = 0.16) {
    const cols = Math.max(1, Math.round(Math.sqrt((count * w * this.aspect) / h)))
    const rows = Math.ceil(count / cols)
    for (let j = 0; j < count; j++) {
      const c = j % cols
      const r = Math.floor(j / cols)
      const rank = (j * 7919) % count
      const isHot = hot.includes(j)
      this.put(
        x0 + (cols > 1 ? (c / (cols - 1)) * w : w / 2),
        y0 + (rows > 1 ? (r / (rows - 1)) * h : h / 2),
        isHot || rank < lit ? 1 : dim,
        isHot,
      )
    }
  }

  /** k small clouds on a circle. */
  ring(count: number, k: number, cx: number, cy: number, R: number, r: number, b = 1) {
    for (let c = 0; c < k; c++) {
      const a = (c / k) * Math.PI * 2 - Math.PI / 2
      this.cloud(Math.floor(count / k), cx + (Math.cos(a) * R) / this.aspect, cy + Math.sin(a) * R, r, b)
    }
  }

  line(count: number, x0: number, y0: number, x1: number, y1: number, b = 1, hot = false) {
    for (let j = 0; j < count; j++) {
      const k = count > 1 ? j / (count - 1) : 0.5
      this.put(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, b, hot)
    }
  }

  /** Points along a function y = f(x), x and y in 0..1, drawn inside the rectangle. */
  plot(count: number, f: (x: number) => number, x0: number, y0: number, w: number, h: number, b = 1, hot = false) {
    for (let j = 0; j < count; j++) {
      const u = j / (count - 1)
      this.put(x0 + u * w, y0 + h - f(u) * h, b, hot)
    }
  }

  /** Vertical bars filled with points, heights in proportion. Returns each bar's top centre. */
  bars(count: number, vals: number[], max: number, x0: number, y0: number, w: number, h: number, hot = -1) {
    const n = vals.length
    const gap = 0.35
    const bw = w / (n + (n - 1) * gap)
    const total = vals.reduce((a, v) => a + v, 0)
    const tops: { x: number; y: number }[] = []
    vals.forEach((v, k) => {
      const bh = (v / max) * h
      const x = x0 + k * bw * (1 + gap)
      const c = Math.round((count * v) / total)
      const s = this.i
      for (let j = 0; j < c; j++) this.put(x + rnd(s + j, 7) * bw, y0 + h - rnd(s + j, 8) * bh, k === hot || hot < -1 ? 1 : 0.75, k === hot && rnd(s + j, 9) < 0.18)
      tops.push({ x: x + bw / 2, y: y0 + h - bh })
    })
    // the baseline
    this.line(Math.round(count * 0.04), x0 - 0.02, y0 + h + 0.015, x0 + w + 0.02, y0 + h + 0.015, 0.35)
    return tops
  }

  /** Horizontal bars, one per value, top to bottom. */
  hbars(count: number, vals: number[], max: number, x0: number, y0: number, w: number, h: number) {
    const n = vals.length
    const bh = h / (n * 1.6)
    const total = vals.reduce((a, v) => a + v, 0)
    vals.forEach((v, k) => {
      const len = (v / max) * w
      const y = y0 + k * bh * 1.6
      const c = Math.max(6, Math.round((count * v) / total))
      const s = this.i
      for (let j = 0; j < c; j++) this.put(x0 + rnd(s + j, 10) * Math.max(len, 0.006), y + rnd(s + j, 11) * bh)
    })
  }

  /** The outline of a rectangle. */
  frame(count: number, x0: number, y0: number, w: number, h: number, b = 1) {
    const per = w * this.aspect + h
    const top = Math.round((count * (w * this.aspect)) / per / 2)
    const side = Math.round(count / 2) - top
    this.line(top, x0, y0, x0 + w, y0, b)
    this.line(top, x0, y0 + h, x0 + w, y0 + h, b)
    this.line(side, x0, y0, x0, y0 + h, b)
    this.line(side, x0 + w, y0, x0 + w, y0 + h, b)
  }

  /** Text drawn from points, centred at (cx, cy), h tall. */
  text(count: number, str: string, cx: number, cy: number, h: number, b = 1, hot = false) {
    const ink = glyphs(str)
    const w = (h * ink.ratio) / this.aspect
    const s = this.i
    for (let j = 0; j < count; j++) {
      const p = Math.floor(rnd(s + j, 12) * ink.n)
      this.put(cx - w / 2 + ink.u[p] * w, cy - h / 2 + ink.v[p] * h, b, hot && rnd(s + j, 13) < 0.3)
    }
  }

  /** Points fall below the stage and fade. */
  fall(count: number) {
    const s = this.i
    for (let j = 0; j < count; j++) this.put(0.1 + rnd(s + j, 14) * 0.8, 1.25 + rnd(s + j, 15) * 0.3, 0)
  }

  /** Whatever is left fades out where it is. */
  done() {
    this.i = this.n
    return this
  }
}

const inkCache = new Map<string, { u: Float32Array; v: Float32Array; n: number; ratio: number }>()
function glyphs(str: string) {
  const hit = inkCache.get(str)
  if (hit) return hit
  const H = 120
  const c = document.createElement('canvas')
  const g = c.getContext('2d', { willReadFrequently: true })!
  const font = `600 ${H}px Geist, system-ui, sans-serif`
  g.font = font
  const W = Math.ceil(g.measureText(str).width) + 8
  c.width = W
  c.height = H
  g.font = font
  g.fillStyle = '#fff'
  g.textBaseline = 'middle'
  g.fillText(str, 4, H / 2 + 4)
  const d = g.getImageData(0, 0, W, H).data
  const u: number[] = []
  const v: number[] = []
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2)
      if (d[(y * W + x) * 4 + 3] > 128) {
        u.push(x / W)
        v.push(y / H)
      }
  const out = { u: Float32Array.from(u), v: Float32Array.from(v), n: u.length, ratio: W / H }
  inkCache.set(str, out)
  return out
}
