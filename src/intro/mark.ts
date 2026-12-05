// The mark the particles form at the end of the opening, and the logo it becomes:
// Saagnik's own signature (public/signature.png, white ink on transparent).
export const MARK = { src: '/signature.png', bold: '/signature-bold.png', w: 616, h: 502 }

let img: Promise<HTMLImageElement> | null = null
export const loadMark = () =>
  (img ??= new Promise((ok, fail) => {
    const i = new Image()
    i.onload = () => ok(i)
    i.onerror = fail
    i.src = MARK.src
  }))

/**
 * `n` points spread along the ink of the signature, in a box `width` wide centred on 0,
 * y up. Points follow the strokes, weighted by ink.
 */
export async function sampleMark(n: number, width: number) {
  const im = await loadMark()
  const W = MARK.w
  const H = MARK.h
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const g = cv.getContext('2d', { willReadFrequently: true })!
  g.drawImage(im, 0, 0, W, H)
  const data = g.getImageData(0, 0, W, H).data
  const ink: number[] = []
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 140) ink.push(x, y)
  const height = (H / W) * width
  const out = new Float32Array(n * 3)
  const count = ink.length / 2
  for (let i = 0; i < n; i++) {
    const k = Math.floor(Math.random() * count)
    out[3 * i] = ((ink[2 * k] + Math.random()) / W - 0.5) * width
    out[3 * i + 1] = (0.5 - (ink[2 * k + 1] + Math.random()) / H) * height
    out[3 * i + 2] = (Math.random() - 0.5) * 0.05
  }
  return { points: out, height }
}
