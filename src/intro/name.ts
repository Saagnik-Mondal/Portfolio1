// The name in the hero, as particle targets: the heading's two lines are drawn onto an
// offscreen canvas in their own fonts and places, and points are picked from the ink.

/**
 * Returns n points as (u, v, order): u and v are 0..1 across the given frame (the hologram
 * canvas), and order is how far along the name the point sits, 0 at the left, 1 at the right.
 */
export async function sampleName(h1: HTMLElement, frame: DOMRect, n: number): Promise<Float32Array | null> {
  await document.fonts.ready
  const W = Math.max(1, Math.round(frame.width))
  const H = Math.max(1, Math.round(frame.height))
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d', { willReadFrequently: true })
  if (!g) return null
  g.fillStyle = '#fff'
  const box = h1.getBoundingClientRect()
  for (const el of h1.querySelectorAll<HTMLElement>('[data-name-line]')) {
    const cs = getComputedStyle(el)
    g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
    const text = (el.textContent ?? '').trim()
    const m = g.measureText(text)
    const asc = m.fontBoundingBoxAscent
    const desc = m.fontBoundingBoxDescent
    // the line box is the span's own height; the glyphs sit centred in it, as CSS lays them
    const base = box.top - frame.top + el.offsetTop + (el.offsetHeight - asc - desc) / 2 + asc
    let x = box.left - frame.left + el.offsetLeft + parseFloat(cs.paddingLeft)
    const ls = parseFloat(cs.letterSpacing) || 0
    const spaced = g as CanvasRenderingContext2D & { letterSpacing?: string }
    if (typeof spaced.letterSpacing === 'string') {
      spaced.letterSpacing = `${ls}px`
      g.fillText(text, x, base)
    } else {
      for (const ch of text) {
        g.fillText(ch, x, base)
        x += g.measureText(ch).width + ls
      }
    }
  }
  const d = g.getImageData(0, 0, W, H).data
  const ink: number[] = []
  let x0 = W
  let x1 = 0
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2)
      if (d[(y * W + x) * 4 + 3] > 128) {
        ink.push(x, y)
        if (x < x0) x0 = x
        if (x > x1) x1 = x
      }
  const k = ink.length / 2
  if (!k) return null
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const j = Math.floor(Math.random() * k)
    const x = ink[2 * j] + Math.random() * 2
    const y = ink[2 * j + 1] + Math.random() * 2
    out[3 * i] = x / W
    out[3 * i + 1] = y / H
    out[3 * i + 2] = (x - x0) / Math.max(1, x1 - x0)
  }
  return out
}
