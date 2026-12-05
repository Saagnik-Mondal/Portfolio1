// The opening: thousands of points of pure noise run back through a diffusion noise
// schedule until they become my name and the knight. Drawn on one canvas, no images.
import { useEffect, useRef, type RefObject } from 'react'
import { KNIGHT_PATH } from '../ui/Knight'
import { motionOK } from '../lib/scroll'
import { T, alphaBar, onSkip, setIntro } from './store'

const HOLD = 500 // ms of pure noise before the reverse process starts
const RUN = 3600 // ms from t = 1000 to t = 0
const PAPER = '242,239,233'
const SIGNAL = '255,79,0'

function gauss() {
  let u = 0
  while (!u) u = Math.random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random())
}

export default function Denoise({ name, knight }: { name: RefObject<HTMLElement>; knight: RefObject<HTMLElement> }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = ref.current!
    const g = c.getContext('2d')!
    let W = 0
    let H = 0
    let dpr = 1
    let n = 0
    let nameN = 0 // points [0, nameN) make the name, the rest the knight
    let tx = new Float32Array(0)
    let ty = tx
    let ex = tx
    let ey = tx
    let px = tx
    let py = tx
    let vx = tx
    let vy = tx
    let dot = 2
    let raf = 0
    let dead = false
    let start = 0
    let finished = false
    let nameFade = 1
    let mx = -1e4
    let my = -1e4

    /** Sample target points from the laid-out name and the knight box. */
    function build() {
      const box = c.getBoundingClientRect()
      W = box.width
      H = box.height
      dpr = Math.min(devicePixelRatio || 1, 2)
      c.width = Math.round(W * dpr)
      c.height = Math.round(H * dpr)
      const off = document.createElement('canvas')
      off.width = Math.ceil(W)
      off.height = Math.ceil(H)
      const o = off.getContext('2d', { willReadFrequently: true })!
      let size = 100
      // the name, in red
      o.fillStyle = '#f00'
      for (const line of Array.from(name.current?.children ?? []) as HTMLElement[]) {
        const r = line.getBoundingClientRect()
        const cs = getComputedStyle(line)
        size = parseFloat(cs.fontSize)
        o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
        ;(o as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = cs.letterSpacing
        o.textBaseline = 'alphabetic'
        const m = o.measureText(line.textContent ?? '')
        const asc = m.fontBoundingBoxAscent ?? size * 0.9
        const desc = m.fontBoundingBoxDescent ?? size * 0.22
        o.fillText(line.textContent ?? '', r.left - box.left, r.top - box.top + (r.height - asc - desc) / 2 + asc)
      }
      // the knight, in green
      const k = knight.current?.getBoundingClientRect()
      if (k && k.width > 0) {
        const s = Math.min(k.width / 86, k.height / 104)
        o.save()
        o.translate(k.left - box.left + (k.width - 86 * s) / 2 + 44 * s, k.top - box.top + (k.height - 104 * s) / 2 - 2 * s)
        o.scale(s, s)
        o.fillStyle = '#0f0'
        o.fill(new Path2D(KNIGHT_PATH))
        o.restore()
      }
      const img = o.getImageData(0, 0, off.width, off.height).data
      const pick = (gap: number) => {
        const a: number[] = []
        const b: number[] = []
        for (let y = gap / 2; y < off.height; y += gap)
          for (let x = gap / 2; x < off.width; x += gap) {
            const i = (Math.floor(y) * off.width + Math.floor(x)) * 4
            if (img[i] > 128) a.push(x, y)
            else if (img[i + 1] > 128) b.push(x, y)
          }
        return { a, b }
      }
      let gap = Math.max(2.4, Math.min(6, size / 44))
      let p = pick(gap)
      while ((p.a.length + p.b.length) / 2 > 14000) p = pick((gap *= 1.15))
      dot = Math.max(1.3, gap * 0.5)
      const pts = [...p.a, ...p.b]
      nameN = p.a.length / 2
      n = pts.length / 2
      tx = new Float32Array(n)
      ty = new Float32Array(n)
      ex = new Float32Array(n)
      ey = new Float32Array(n)
      px = new Float32Array(n)
      py = new Float32Array(n)
      vx = new Float32Array(n)
      vy = new Float32Array(n)
      for (let i = 0; i < n; i++) {
        tx[i] = pts[2 * i] + (Math.random() - 0.5) * gap * 0.35
        ty[i] = pts[2 * i + 1] + (Math.random() - 0.5) * gap * 0.35
        ex[i] = gauss()
        ey[i] = gauss()
        px[i] = tx[i]
        py[i] = ty[i]
      }
    }

    function paint(t: number) {
      const ab = alphaBar(t)
      const a = Math.sqrt(ab)
      const s = Math.sqrt(1 - ab)
      const cx = W / 2
      const cy = H / 2
      const sx = W * 0.3
      const sy = H * 0.32
      // fresh noise each step, as in sampling, shrinking with the noise level
      const shimmer = s * 3.2
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, H)
      for (let pass = 0; pass < 2; pass++) {
        const from = pass ? nameN : 0
        const to = pass ? n : nameN
        g.fillStyle = pass ? `rgba(${SIGNAL},1)` : `rgba(${PAPER},${(0.55 + 0.4 * ab) * nameFade})`
        if (!pass && nameFade <= 0) continue
        g.beginPath()
        for (let i = from; i < to; i++) {
          const x = t > 0 ? cx + a * (tx[i] - cx) + s * ex[i] * sx + (Math.random() - 0.5) * shimmer : px[i]
          const y = t > 0 ? cy + a * (ty[i] - cy) + s * ey[i] * sy + (Math.random() - 0.5) * shimmer : py[i]
          g.rect(x - dot / 2, y - dot / 2, dot, dot)
        }
        g.fill()
      }
    }

    // after the opening: the knight's points scatter from the pointer and settle back
    let resting = true
    function settle() {
      raf = 0
      let energy = 0
      for (let i = nameN; i < n; i++) {
        const dx = px[i] - mx
        const dy = py[i] - my
        const d2 = dx * dx + dy * dy
        if (d2 < 9000) {
          const d = Math.sqrt(d2) || 1
          const f = (1 - d / 95) * 2.6
          vx[i] += (dx / d) * f + (Math.random() - 0.5) * f
          vy[i] += (dy / d) * f + (Math.random() - 0.5) * f
        }
        vx[i] = (vx[i] + (tx[i] - px[i]) * 0.045) * 0.86
        vy[i] = (vy[i] + (ty[i] - py[i]) * 0.045) * 0.86
        px[i] += vx[i]
        py[i] += vy[i]
        energy += Math.abs(vx[i]) + Math.abs(vy[i])
      }
      if (nameFade > 0) {
        nameFade = Math.max(0, nameFade - 0.035)
        energy += 1
      }
      paint(0)
      resting = energy < 0.5
      if (!resting) raf = requestAnimationFrame(settle)
    }
    const wake = () => {
      if (finished && !raf) raf = requestAnimationFrame(settle)
    }

    function finish() {
      if (finished) return
      finished = true
      cancelAnimationFrame(raf)
      raf = 0
      for (let i = 0; i < n; i++) {
        px[i] = tx[i]
        py[i] = ty[i]
      }
      setIntro({ t: 0, phase: 'done' })
      onSkip(null)
      if (!motionOK) nameFade = 0
      paint(0)
      wake()
    }

    function run(now: number) {
      raf = 0
      if (dead) return
      if (!start) start = now
      const e = now - start
      let t = T
      if (e > HOLD) t = Math.max(0, Math.round(T * (1 - (e - HOLD) / RUN)))
      else for (let i = 0; i < n; i++) (ex[i] += (Math.random() - 0.5) * 0.02), (ey[i] += (Math.random() - 0.5) * 0.02)
      setIntro({ t })
      if (t === 0) return finish()
      paint(t)
      raf = requestAnimationFrame(run)
    }

    const fontsReady = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1500))])
    fontsReady.then(() => {
      if (dead) return
      build()
      if (!motionOK) return finish()
      onSkip(finish)
      paint(T)
      raf = requestAnimationFrame(run)
    })

    const resize = () => {
      if (!finished || dead) return
      build()
      nameFade = 0
      paint(0)
    }
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect()
      mx = e.clientX - r.left
      my = e.clientY - r.top
      wake()
    }
    const leave = () => {
      mx = my = -1e4
    }
    let rt = 0
    const onResize = () => {
      clearTimeout(rt)
      rt = window.setTimeout(resize, 150)
    }
    addEventListener('resize', onResize)
    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      dead = true
      cancelAnimationFrame(raf)
      onSkip(null)
      removeEventListener('resize', onResize)
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [name, knight])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
}
