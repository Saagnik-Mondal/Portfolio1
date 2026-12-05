// The page is laid on a board: eight columns of hairlines behind everything.
// Where the pointer is, the squares a knight could jump to light up.
import { useEffect, useRef } from 'react'
import { useTour } from './store'

const JUMPS = [
  [1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2],
]

/** The content box of `.page`, so the columns line up with the layout. */
function columns() {
  const W = document.documentElement.clientWidth
  const pad = W >= 1024 ? 56 : W >= 640 ? 40 : 20
  const outer = Math.min(W, 1408)
  const left = (W - outer) / 2 + pad
  return { W, left, s: (outer - 2 * pad) / 8 }
}

export default function Grid() {
  const ref = useRef<HTMLCanvasElement>(null)
  const { phase } = useTour()

  useEffect(() => {
    const c = ref.current!
    const g = c.getContext('2d')!
    const fine = matchMedia('(pointer: fine)').matches
    let mx = -1
    let my = -1
    let cell = ''
    let alpha = 0
    let goal = 0
    let raf = 0
    let idle = 0

    const draw = () => {
      raf = 0
      const { W, left, s } = columns()
      const H = innerHeight
      const dpr = Math.min(devicePixelRatio || 1, 2)
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) {
        c.width = Math.round(W * dpr)
        c.height = Math.round(H * dpr)
        c.style.width = W + 'px'
        c.style.height = H + 'px'
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, H)
      const off = -(scrollY % s)

      // the knight's targets
      alpha += (goal - alpha) * 0.18
      if (Math.abs(goal - alpha) < 0.01) alpha = goal
      if (mx >= 0 && alpha > 0) {
        const col = Math.floor((mx - left) / s)
        const row = Math.floor((my + scrollY) / s)
        if (col >= 0 && col < 8) {
          g.strokeStyle = `rgba(18,18,18,${0.18 * alpha})`
          g.lineWidth = 1
          g.strokeRect(left + col * s + 0.5, row * s - scrollY + 0.5, s - 1, s - 1)
          for (const [dc, dr] of JUMPS) {
            const tc = col + dc
            if (tc < 0 || tc > 7) continue
            const x = left + tc * s
            const y = (row + dr) * s - scrollY
            if (y + s < 0 || y > H) continue
            g.fillStyle = `rgba(255,79,0,${0.07 * alpha})`
            g.fillRect(x, y, s, s)
            g.fillStyle = `rgba(255,79,0,${0.75 * alpha})`
            g.beginPath()
            g.arc(x + s / 2, y + s / 2, 2.5, 0, Math.PI * 2)
            g.fill()
          }
        }
      }

      // the hairlines
      g.strokeStyle = 'rgba(18,18,18,0.07)'
      g.lineWidth = 1
      g.beginPath()
      for (let k = 0; k <= 8; k++) {
        const x = Math.round(left + k * s) + 0.5
        g.moveTo(x, 0)
        g.lineTo(x, H)
      }
      for (let y = off; y < H; y += s) {
        const yy = Math.round(y) + 0.5
        g.moveTo(left, yy)
        g.lineTo(left + 8 * s, yy)
      }
      g.stroke()

      if (alpha !== goal) ask()
    }
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mx = e.clientX
      my = e.clientY
      const { left, s } = columns()
      const now = `${Math.floor((mx - left) / s)}:${Math.floor((my + scrollY) / s)}`
      if (now !== cell) {
        cell = now
        alpha = Math.min(alpha, 0.25) // each new square fades in
      }
      goal = 1
      clearTimeout(idle)
      idle = window.setTimeout(() => {
        goal = 0
        ask()
      }, 2200)
      ask()
    }
    const leave = () => {
      goal = 0
      ask()
    }

    draw()
    addEventListener('resize', ask)
    addEventListener('scroll', ask, { passive: true })
    if (fine) {
      addEventListener('pointermove', move, { passive: true })
      document.documentElement.addEventListener('pointerleave', leave)
    }
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(idle)
      removeEventListener('resize', ask)
      removeEventListener('scroll', ask)
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-0 transition-opacity duration-1000"
      style={{ opacity: phase === 'done' ? 1 : 0 }}
    />
  )
}
