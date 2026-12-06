// A field of glowing amber points that glide from one shape to the next: the opening's
// particles, carried into the page. Each project scene drives one field with its beats.
import type { Shape } from './shape'

export type Box = { x: number; y: number; w: number; h: number }

function sprite(px: number, core: string) {
  const c = document.createElement('canvas')
  c.width = c.height = px * 2
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(px, px, 0, px, px, px)
  r.addColorStop(0, core)
  r.addColorStop(0.22, 'rgba(255,150,80,0.85)')
  r.addColorStop(0.55, 'rgba(255,138,61,0.22)')
  r.addColorStop(1, 'rgba(255,138,61,0)')
  g.fillStyle = r
  g.fillRect(0, 0, px * 2, px * 2)
  return c
}

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2)

export class Field {
  readonly n: number
  readonly aspect: number
  box: Box = { x: 0, y: 0, w: 1, h: 1 }
  private sx: Float32Array
  private sy: Float32Array
  private sb: Float32Array
  private tx: Float32Array
  private ty: Float32Array
  private tb: Float32Array
  private sh: Uint8Array
  private th: Uint8Array
  private seed: Float32Array
  private delay: Float32Array
  private t0 = -1e6
  private readonly dur = 1.2
  private raf = 0
  private on = false
  private dpr = 1
  private W = 0
  private H = 0
  private g: CanvasRenderingContext2D
  private amber = sprite(24, 'rgba(255,214,180,1)')
  private hot = sprite(32, 'rgba(255,248,240,1)')

  constructor(
    private canvas: HTMLCanvasElement,
    n: number,
    aspect: number,
    private place: (w: number, h: number) => Box,
    private still = false,
  ) {
    this.n = n
    this.aspect = aspect
    this.g = canvas.getContext('2d')!
    const f = () => new Float32Array(n)
    this.sx = f()
    this.sy = f()
    this.sb = f()
    this.tx = f()
    this.ty = f()
    this.tb = f()
    this.sh = new Uint8Array(n)
    this.th = new Uint8Array(n)
    this.seed = f()
    this.delay = f()
    for (let i = 0; i < n; i++) {
      const s = Math.sin(i * 91.17) * 43758.5453
      this.seed[i] = s - Math.floor(s)
      this.tx[i] = this.sx[i] = 0.5 + (this.seed[i] - 0.5) * 1.6
      this.ty[i] = this.sy[i] = 0.5 + (((i * 0.618) % 1) - 0.5) * 1.6
    }
    this.resize()
  }

  resize() {
    this.dpr = Math.min(2, devicePixelRatio || 1)
    this.W = this.canvas.clientWidth
    this.H = this.canvas.clientHeight
    this.canvas.width = Math.round(this.W * this.dpr)
    this.canvas.height = Math.round(this.H * this.dpr)
    this.box = this.place(this.W, this.H)
    if (!this.on) this.draw(performance.now() / 1000)
  }

  /** Where point i is now, part way through its move. */
  private now(i: number, t: number) {
    const k = ease(clamp((t - this.t0 - this.delay[i]) / this.dur))
    return {
      k,
      x: this.sx[i] + (this.tx[i] - this.sx[i]) * k,
      y: this.sy[i] + (this.ty[i] - this.sy[i]) * k,
      b: this.sb[i] + (this.tb[i] - this.sb[i]) * k,
    }
  }

  /** Move every point to the shape. Points the shape leaves out fade where they are. */
  set(s: Shape) {
    const t = performance.now() / 1000
    for (let i = 0; i < this.n; i++) {
      const c = this.now(i, t)
      this.sx[i] = c.x
      this.sy[i] = c.y
      this.sb[i] = c.b
      this.sh[i] = c.k > 0.5 ? this.th[i] : this.sh[i]
      const nx = s.x[i]
      const hidden = Number.isNaN(nx)
      this.tx[i] = hidden ? c.x : nx
      this.ty[i] = hidden ? c.y : s.y[i]
      this.tb[i] = hidden ? 0 : s.b[i]
      this.th[i] = s.hot[i]
      // a wave from left to right, loosened a little per point
      this.delay[i] = this.still ? 0 : 0.3 * this.seed[i] + 0.28 * clamp(this.tx[i])
    }
    this.t0 = this.still ? -1e6 : t
    if (!this.on) this.draw(t)
  }

  run(on: boolean) {
    if (on === this.on) return
    this.on = on
    cancelAnimationFrame(this.raf)
    if (!on) return
    const loop = (ms: number) => {
      this.raf = requestAnimationFrame(loop)
      this.draw(ms / 1000)
    }
    this.raf = requestAnimationFrame(loop)
  }

  private draw(t: number) {
    const { g, box } = this
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    g.globalCompositeOperation = 'source-over'
    g.globalAlpha = 1
    g.clearRect(0, 0, this.W, this.H)
    g.globalCompositeOperation = 'lighter'
    const r = Math.max(1.5, Math.min(2.6, box.w / 380))
    const drift = this.still ? 0 : 0.0016
    for (let i = 0; i < this.n; i++) {
      const c = this.now(i, t)
      if (c.b < 0.012) continue
      const sd = this.seed[i]
      // a slight arc in flight, and a slow drift at rest
      const arc = Math.sin(c.k * Math.PI) * (sd - 0.5) * 0.08
      const x = c.x + arc + Math.sin(t * 0.6 + sd * 40) * drift
      const y = c.y - Math.abs(arc) * 0.6 + Math.cos(t * 0.5 + sd * 31) * drift
      const hot = (c.k > 0.5 ? this.th[i] : this.sh[i]) === 1
      const s = hot ? r * 3.4 : r * 2.3
      g.globalAlpha = c.b > 1 ? 1 : c.b
      g.drawImage(hot ? this.hot : this.amber, box.x + x * box.w - s, box.y + y * box.h - s, s * 2, s * 2)
    }
  }

  dispose() {
    this.run(false)
  }
}
