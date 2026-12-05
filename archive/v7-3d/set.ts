// The chess set, after the 1950s Soviet "Latvian" pattern: wide domed bases, tall trumpet
// stems, hourglass crowns with a finial in the other wood, an onion bishop, a slotted rook,
// and a carved knight with an open mouth and a grooved mane. Boxwood and ebonised boxwood
// on green felt. One square is one unit.
import * as THREE from 'three'

export type Kind = 'p' | 'r' | 'n' | 'b' | 'q' | 'k'
export type Side = 'w' | 'b'

type P = [number, number]
const SEG = 48
const FELT = 0.012

function arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 10): P[] {
  const out: P[] = []
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180
    out.push([Math.max(0, cx + rx * Math.cos(a)), cy + ry * Math.sin(a)])
  }
  return out
}

/** A concave flare: wide at the bottom, narrowing upward (or the reverse). */
function trumpet(r0: number, y0: number, r1: number, y1: number, pow = 2.3, n = 16): P[] {
  const out: P[] = []
  for (let i = 1; i <= n; i++) {
    const t = i / n
    out.push([r1 + (r0 - r1) * Math.pow(1 - t, pow), y0 + (y1 - y0) * t])
  }
  return out
}
/** Narrow at the bottom, flaring out at the top: the cup of a crown. */
function cup(r0: number, y0: number, r1: number, y1: number, pow = 2.2, n = 12): P[] {
  const out: P[] = []
  for (let i = 1; i <= n; i++) {
    const t = i / n
    out.push([r0 + (r1 - r0) * Math.pow(t, pow), y0 + (y1 - y0) * t])
  }
  return out
}

/** The Latvian foot: a flat rim, a rounded dome, a bead. Ends at radius 0.6R, height 0.19. */
function foot(R: number): P[] {
  return [
    [0, 0],
    [R, 0],
    [R, 0.02],
    ...arc(0.66 * R, 0.02, 0.34 * R, 0.12, 0, 90, 12).slice(1),
    ...arc(0.66 * R, 0.165, 0.022, 0.022, -90, 90, 8),
    [0.6 * R, 0.19],
  ]
}

const lathe = (points: P[]) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), SEG)

export const FOOT_R: Record<Kind, number> = { k: 0.4, q: 0.39, b: 0.36, n: 0.38, r: 0.38, p: 0.32 }

const body: Record<Exclude<Kind, 'n'>, P[]> = {
  k: [
    ...foot(0.4),
    ...trumpet(0.24, 0.19, 0.095, 1.02, 2.5),
    [0.165, 1.04],
    [0.175, 1.065],
    [0.168, 1.085],
    [0.1, 1.095],
    [0.085, 1.12],
    ...cup(0.085, 1.12, 0.165, 1.36),
    [0.172, 1.372],
    [0.172, 1.398],
    [0.14, 1.404],
    [0.05, 1.39],
    [0, 1.39],
  ],
  q: [
    ...foot(0.39),
    ...trumpet(0.234, 0.19, 0.095, 0.9, 2.5),
    [0.158, 0.92],
    [0.168, 0.945],
    [0.162, 0.965],
    [0.1, 0.975],
    [0.085, 0.995],
    ...cup(0.085, 0.995, 0.162, 1.2),
    [0.17, 1.21],
    [0.17, 1.232],
    [0.128, 1.232],
    [0.12, 1.215],
    [0, 1.215],
  ],
  b: [
    ...foot(0.36),
    ...trumpet(0.216, 0.19, 0.07, 0.8, 2.5),
    [0.138, 0.82],
    [0.148, 0.845],
    [0.142, 0.862],
    [0.075, 0.872],
    [0.06, 0.89],
    [0.085, 0.91],
    [0.111, 0.94],
    [0.122, 0.975],
    [0.116, 1.01],
    [0.096, 1.045],
    [0.066, 1.08],
    [0.04, 1.11],
    [0.024, 1.14],
    [0.017, 1.17],
    ...arc(0, 1.19, 0.022, 0.022, -60, 90, 8),
  ],
  p: [
    ...foot(0.32),
    ...trumpet(0.192, 0.19, 0.07, 0.5, 2.4),
    [0.128, 0.515],
    [0.138, 0.535],
    [0.132, 0.55],
    [0.07, 0.56],
    ...arc(0, 0.648, 0.1, 0.095, -64, 90, 16),
  ],
  r: [
    ...foot(0.38),
    [0.21, 0.24],
    [0.2, 0.32],
    [0.198, 0.6],
    [0.2, 0.8],
    [0.206, 0.86],
    [0.216, 0.88],
    [0.216, 0.9],
    [0.165, 0.9],
    [0.16, 0.88],
    [0, 0.88],
  ],
}

/** Ring sectors standing on a crown or a rook: n teeth with gaps of `gap` radians. */
function teeth(n: number, gap: number, rIn: number, rOut: number, y: number, h: number, phase = 0) {
  const parts: THREE.BufferGeometry[] = []
  const step = (Math.PI * 2) / n
  for (let i = 0; i < n; i++) {
    const a0 = phase + i * step + gap / 2
    const a1 = a0 + step - gap
    const s = new THREE.Shape()
    s.absarc(0, 0, rOut, a0, a1, false)
    s.absarc(0, 0, rIn, a1, a0, true)
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 2, curveSegments: 12 })
    g.rotateX(-Math.PI / 2)
    g.translate(0, y, 0)
    parts.push(g)
  }
  return parts
}

// ---------------------------------------------------------------- the knight

// The head in profile, facing +x, from the collar (y = 0) to the ear tips.
const BACK: [P, P, P, P] = [
  [-0.07, 0.8],
  [-0.31, 0.79],
  [-0.41, 0.3],
  [-0.2, 0],
]
function knightShape() {
  const s = new THREE.Shape()
  s.moveTo(-0.2, 0)
  s.lineTo(0.15, 0)
  s.quadraticCurveTo(0.22, 0.12, 0.11, 0.24) // chest
  s.quadraticCurveTo(0.05, 0.3, 0.1, 0.355) // throat
  s.lineTo(0.27, 0.405) // under the jaw
  s.quadraticCurveTo(0.34, 0.415, 0.355, 0.455) // chin
  s.lineTo(0.285, 0.478) // open mouth
  s.lineTo(0.37, 0.51) // upper lip
  s.quadraticCurveTo(0.39, 0.545, 0.36, 0.57) // muzzle
  s.lineTo(0.17, 0.7) // nose bridge
  s.quadraticCurveTo(0.12, 0.745, 0.1, 0.77) // forehead
  s.lineTo(0.13, 0.9) // front ear
  s.lineTo(0.045, 0.815)
  s.lineTo(0.01, 0.885) // back ear
  s.lineTo(BACK[0][0], BACK[0][1])
  s.bezierCurveTo(BACK[1][0], BACK[1][1], BACK[2][0], BACK[2][1], BACK[3][0], BACK[3][1]) // the arched neck
  return s
}

const bez = (t: number, a: number, b: number, c: number, d: number) =>
  (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d

/**
 * Carving for the sides of the head, drawn in the head's own coordinates:
 * the grooved mane, the eye, the nostril and the cheek. Used as a bump map.
 */
function knightCarving() {
  const S = 1024
  const X0 = -0.5
  const Y0 = -0.08
  const SPAN = 1.0
  const c = document.createElement('canvas')
  c.width = c.height = S
  const x = c.getContext('2d')!
  const px = (u: number) => ((u - X0) / SPAN) * S
  const py = (v: number) => S - ((v - Y0) / SPAN) * S
  x.fillStyle = '#fff'
  x.fillRect(0, 0, S, S)
  x.strokeStyle = '#000'
  x.lineCap = 'round'
  x.filter = 'blur(4px)'
  // five mane grooves, following the arch of the neck
  for (let g = 1; g <= 5; g++) {
    const d = 0.034 * g
    x.lineWidth = 13
    x.beginPath()
    for (let i = 0; i <= 40; i++) {
      const t = 0.03 + (0.58 * i) / 40
      const bx = bez(t, BACK[0][0], BACK[1][0], BACK[2][0], BACK[3][0])
      const by = bez(t, BACK[0][1], BACK[1][1], BACK[2][1], BACK[3][1])
      const e = 0.002
      const dx = bez(t + e, BACK[0][0], BACK[1][0], BACK[2][0], BACK[3][0]) - bx
      const dy = bez(t + e, BACK[0][1], BACK[1][1], BACK[2][1], BACK[3][1]) - by
      const l = Math.hypot(dx, dy)
      // inward normal (the curve runs top to bottom along the back)
      const nx = -dy / l
      const ny = dx / l
      const taper = 1 - Math.max(0, (t - 0.45) / 0.2)
      const u = bx - nx * d * taper
      const v = by - ny * d * taper
      if (i === 0) x.moveTo(px(u), py(v))
      else x.lineTo(px(u), py(v))
    }
    x.stroke()
  }
  // eye
  x.lineWidth = 7
  x.beginPath()
  x.ellipse(px(0.16), py(0.635), 18, 9, -0.5, 0, Math.PI * 2)
  x.stroke()
  // nostril
  x.fillStyle = '#000'
  x.beginPath()
  x.ellipse(px(0.325), py(0.545), 9, 6, -0.6, 0, Math.PI * 2)
  x.fill()

  const t = new THREE.CanvasTexture(c)
  // cap UVs are the shape's own (x, y): map that range onto the canvas
  t.repeat.set(1 / SPAN, 1 / SPAN)
  t.offset.set(-X0 / SPAN, -Y0 / SPAN)
  return t
}

function knightHead() {
  const g = new THREE.ExtrudeGeometry(knightShape(), {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.045,
    bevelSegments: 5,
    curveSegments: 16,
  })
  g.translate(0, 0, -0.065)
  return g
}

const PLINTH: P[] = [
  ...foot(0.38),
  ...trumpet(0.228, 0.19, 0.17, 0.27, 1.5, 6),
  [0.205, 0.29],
  [0.212, 0.31],
  [0.198, 0.33],
  [0.16, 0.335],
  [0.15, 0.35],
  [0, 0.35],
]

// ---------------------------------------------------------------- parts and materials

/** Which material a part takes: the piece's own wood, the other wood, felt, or the carved head. */
type Mat = 'own' | 'other' | 'felt' | 'head'
export type Part = { geo: THREE.BufferGeometry; mat: Mat; y?: number }

export function buildGeometries(): Record<Kind, Part[]> {
  const felt = (k: Kind): Part => ({ geo: new THREE.CylinderGeometry(FOOT_R[k] * 0.97, FOOT_R[k] * 0.97, FELT, 48).translate(0, FELT / 2, 0), mat: 'felt' })
  const finialKing = lathe([
    [0, 1.385],
    [0.03, 1.39],
    [0.022, 1.41],
    [0.04, 1.45],
    [0.05, 1.49],
    [0.048, 1.52],
    [0.038, 1.56],
    [0.024, 1.6],
    [0.011, 1.645],
    [0, 1.67],
  ])
  const finialQueen = lathe([[0, 1.21], [0.026, 1.22], [0.02, 1.24], ...arc(0, 1.283, 0.046, 0.046, -64, 90, 12)])
  const head = knightHead()
  head.translate(0, 0.33, 0)
  return {
    k: [felt('k'), { geo: lathe(body.k), mat: 'own' }, { geo: finialKing, mat: 'other' }],
    q: [felt('q'), { geo: lathe(body.q), mat: 'own' }, ...teeth(8, 0.32, 0.128, 0.17, 1.232, 0.03).map((geo) => ({ geo, mat: 'own' as Mat })), { geo: finialQueen, mat: 'other' }],
    b: [felt('b'), { geo: lathe(body.b), mat: 'own' }],
    n: [felt('n'), { geo: lathe(PLINTH), mat: 'own' }, { geo: head, mat: 'head' }],
    r: [felt('r'), { geo: lathe(body.r), mat: 'own' }, ...teeth(2, 0.22, 0.165, 0.216, 0.9, 0.075, Math.PI / 4).map((geo) => ({ geo, mat: 'own' as Mat }))],
    p: [felt('p'), { geo: lathe(body.p), mat: 'own' }],
  }
}

/** Fine vertical grain for turned wood (lathe UVs run around the piece and up it). */
function grain() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 256
  const x = c.getContext('2d')!
  x.fillStyle = '#fff'
  x.fillRect(0, 0, 512, 256)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 170; i++) {
    const gx = rnd() * 512
    x.strokeStyle = `rgba(90,60,25,${0.03 + rnd() * 0.09})`
    x.lineWidth = 0.6 + rnd() * 2.2
    x.beginPath()
    for (let y = 0; y <= 256; y += 16) x.lineTo(gx + Math.sin(y * 0.03 + i) * 2.5, y)
    x.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(2, 1)
  return t
}

export function buildMaterials() {
  const g = grain()
  const carve = knightCarving()
  const wood = (color: string, rough: number, coat: number) =>
    new THREE.MeshPhysicalMaterial({ color, map: g, roughness: rough, clearcoat: coat, clearcoatRoughness: 0.32 })
  const box = wood('#E9CF9F', 0.46, 0.3)
  const ebony = wood('#17130F', 0.4, 0.5)
  const head = (base: THREE.MeshPhysicalMaterial) => {
    const m = base.clone()
    m.map = null
    m.bumpMap = carve
    m.bumpScale = 7
    // extruded geometry: group 0 is the two flat sides (carved), group 1 the edges
    return [m, base]
  }
  return {
    w: box,
    b: ebony,
    felt: new THREE.MeshStandardMaterial({ color: '#2F4D2B', roughness: 1 }),
    headW: head(box),
    headB: head(ebony),
  }
}
export type Materials = ReturnType<typeof buildMaterials>

export function makePiece(geo: Record<Kind, Part[]>, mats: Materials, kind: Kind, side: Side) {
  const g = new THREE.Group()
  const own = side === 'w' ? mats.w : mats.b
  const other = side === 'w' ? mats.b : mats.w
  for (const part of geo[kind]) {
    const m =
      part.mat === 'felt'
        ? new THREE.Mesh(part.geo, mats.felt)
        : part.mat === 'head'
          ? new THREE.Mesh(part.geo, side === 'w' ? mats.headW : mats.headB)
          : new THREE.Mesh(part.geo, part.mat === 'own' ? own : other)
    if (part.mat !== 'felt') m.position.y = FELT
    m.castShadow = part.mat !== 'felt'
    m.receiveShadow = true
    g.add(m)
  }
  // knights stand in profile to the viewer, turned a little toward the other side
  if (kind === 'n') g.rotation.y = side === 'w' ? 0.4 : Math.PI + 0.4
  return g
}

// ---------------------------------------------------------------- the board

export const FRAME = 0.46
export const LIGHT = '#E6DFD2'
export const DARK = '#A3967F'
export const INK = '#1B1917'

/** Square name to board position. White sits at +z. */
export function sq(name: string) {
  const f = name.charCodeAt(0) - 97
  const r = Number(name[1]) - 1
  return new THREE.Vector3(f - 3.5, 0, 3.5 - r)
}

function boardTexture() {
  const px = 2048
  const size = 8 + FRAME * 2
  const u = px / size
  const c = document.createElement('canvas')
  c.width = c.height = px
  const x = c.getContext('2d')!
  x.fillStyle = INK
  x.fillRect(0, 0, px, px)
  for (let f = 0; f < 8; f++)
    for (let r = 0; r < 8; r++) {
      x.fillStyle = (f + r) % 2 === 0 ? LIGHT : DARK
      x.fillRect((FRAME + f) * u, (FRAME + r) * u, u + 0.5, u + 0.5)
    }
  x.strokeStyle = 'rgba(242,239,233,0.35)'
  x.lineWidth = 2
  x.strokeRect(FRAME * u - 6, FRAME * u - 6, 8 * u + 12, 8 * u + 12)
  x.fillStyle = 'rgba(242,239,233,0.62)'
  x.font = `500 ${Math.round(u * 0.2)}px "Geist Mono", ui-monospace, monospace`
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  for (let i = 0; i < 8; i++) {
    const file = String.fromCharCode(97 + i)
    const rank = String(8 - i)
    x.fillText(file, (FRAME + i + 0.5) * u, (FRAME / 2) * u)
    x.fillText(file, (FRAME + i + 0.5) * u, (size - FRAME / 2) * u)
    x.fillText(rank, (FRAME / 2) * u, (FRAME + i + 0.5) * u)
    x.fillText(rank, (size - FRAME / 2) * u, (FRAME + i + 0.5) * u)
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

export function buildBoard() {
  const size = 8 + FRAME * 2
  const g = new THREE.Group()
  const slab = new THREE.Mesh(new THREE.BoxGeometry(size, 0.26, size), new THREE.MeshPhysicalMaterial({ color: INK, roughness: 0.4, clearcoat: 0.6 }))
  slab.position.y = -0.13
  slab.receiveShadow = true
  slab.castShadow = true
  const top = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshPhysicalMaterial({ map: boardTexture(), roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 }),
  )
  top.rotation.x = -Math.PI / 2
  top.position.y = 0.001
  top.receiveShadow = true
  g.add(slab, top)
  return g
}

/** An orange square drawn on the board: last move, or the piece in focus. */
export function marker(opacity: number) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#FF4F00', transparent: true, opacity, depthWrite: false }))
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.004
  m.visible = false
  return m
}

export const START: Record<string, [Kind, Side]> = (() => {
  const back: Kind[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r']
  const out: Record<string, [Kind, Side]> = {}
  for (let f = 0; f < 8; f++) {
    const file = String.fromCharCode(97 + f)
    out[`${file}1`] = [back[f], 'w']
    out[`${file}2`] = ['p', 'w']
    out[`${file}7`] = ['p', 'b']
    out[`${file}8`] = [back[f], 'b']
  }
  return out
})()
