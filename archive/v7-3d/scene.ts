// One 3D board behind the whole page. It plays "the opening" on load, then the
// camera follows the page: each interlude frames one piece, and scrolling moves the camera.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { START, buildBoard, buildGeometries, buildMaterials, makePiece, marker, sq } from './set'

import { LINE } from './line'
export { LINE }

type V = [number, number, number]
export type ShotName =
  | 'hero'
  | 'queen'
  | 'knight'
  | 'knights'
  | 'bishop'
  | 'rook'
  | 'pawn'
  | 'blackQueen'
  | 'pawns'
  | 'board'
  | 'king'
type Shot = { from: V; to: V; look: V; shift: number; mark?: string; leave?: boolean; far?: number }

// Final position: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6. White's knight stands on d4.
const SHOTS: Record<ShotName, Shot> = {
  hero: { from: [12.2, 12.8, 15.4], to: [6.4, 18, 12.4], look: [0, 0, 0.2], shift: 0.25, leave: true, far: 1.25 },
  queen: { from: [2.6, 1.35, 7.4], to: [-2.8, 1.05, 6.9], look: [-0.5, 0.72, 3.5], shift: 0.22, mark: 'd1' },
  knight: { from: [1.7, 2.25, 3.1], to: [-1.4, 2.0, 3.0], look: [-0.5, 0.62, 0.5], shift: 0.24, mark: 'd4' },
  knights: { from: [1.4, 1.6, 2.7], to: [-3.2, 1.65, 2.3], look: [-1.0, 0.6, -0.5], shift: 0.24, mark: 'c6' },
  bishop: { from: [5.6, 1.45, 5.3], to: [4.3, 1.2, 6.3], look: [1.5, 0.7, 3.5], shift: 0.22, mark: 'f1' },
  rook: { from: [-6.4, 1.2, 6.4], to: [-5.0, 0.95, 7.2], look: [-3.5, 0.55, 3.5], shift: 0.22, mark: 'a1' },
  pawn: { from: [6.6, 0.85, 4.4], to: [6.2, 1.1, 2.0], look: [3.5, 0.42, 2.5], shift: 0.22, mark: 'h2' },
  blackQueen: { from: [1.6, 1.4, -7.2], to: [-2.6, 1.2, -6.8], look: [-0.5, 0.72, -3.5], shift: 0.22, mark: 'd8' },
  pawns: { from: [-7, 0.75, 4.4], to: [-6, 1.5, 6], look: [0.6, 0.35, 2.5], shift: 0.2, mark: 'e4' },
  board: { from: [0, 22.5, 3.6], to: [0, 24, 0.8], look: [0, 0, 0], shift: 0.22, far: 1.2 },
  king: { from: [0.5, 1.75, 7.4], to: [0.5, 1.2, 5.6], look: [0.5, 0.45, -1.6], shift: 0.18, mark: 'e1' },
}

// The intro's camera. First the knight alone on g1 in a spotlight: a slow turn from a low
// three-quarter view to its carved profile. Then wide while the line is played, in close on
// the knight as it takes on d4, and up to the hero view as the lights come up.
const OPEN_KEYS: { t: number; pos: V; look: V; far: number; wide?: number; shift?: number }[] = [
  { t: 0, pos: [4.65, 0.43, 4.22], look: [2.5, 0.74, 3.5], far: 1.3, wide: 1.55, shift: 0.17 },
  { t: 2.9, pos: [3.55, 1.06, 5.35], look: [2.45, 0.72, 3.5], far: 1.3, wide: 1.55, shift: 0.17 },
  { t: 4.1, pos: [2.6, 3.4, 8.4], look: [0.1, 0.25, 0.4], far: 1.45 },
  { t: 5.6, pos: [4.6, 3.6, 6.6], look: [0, 0.3, 0.2], far: 1.4 },
  { t: 6.7, pos: [0.75, 2.15, 3.05], look: [-0.5, 0.6, 0.5], far: 1.3 },
  { t: 7.5, pos: [0.4, 1.95, 2.85], look: [-0.5, 0.62, 0.5], far: 1.3 },
]
// the knight's portrait ends here, and the light opens onto the board by REVEAL_END
const PORTRAIT_END = 2.9
const REVEAL_END = 4.1
const OPEN_FROM = OPEN_KEYS[0].pos
const OPEN_LOOK = OPEN_KEYS[0].look

const DARK_BG = new THREE.Color('#0D0C0B')
const PAPER_BG = new THREE.Color('#F2EFE9')

export type StageEvent = { type: 'ready' } | { type: 'line' } | { type: 'move'; i: number } | { type: 'lit' } | { type: 'done' }

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp = (t: number) => Math.min(1, Math.max(0, t))
const v3 = (a: V) => new THREE.Vector3(...a)

export function createStage(
  canvas: HTMLCanvasElement,
  opts: { reduced: boolean; hold?: boolean; onEvent: (e: StageEvent) => void },
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  const narrowNow = () => canvas.clientWidth / Math.max(1, canvas.clientHeight) < 0.9
  renderer.setPixelRatio(Math.min(devicePixelRatio, narrowNow() ? 1.25 : 1.6))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  scene.background = DARK_BG.clone()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.12

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120)

  // light: a soft studio key with shadows, a sky fill, and a spotlight for the dark opening
  const hemi = new THREE.HemisphereLight('#FFF7EC', '#CFC5B4', 0.08)
  const key = new THREE.DirectionalLight('#FFF4E6', 0.5)
  key.position.set(5, 11, 6)
  key.castShadow = true
  key.shadow.mapSize.setScalar(narrowNow() ? 1024 : 2048)
  key.shadow.radius = 2
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 })
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.02
  const spot = new THREE.SpotLight('#FFE9D2', 3.2, 0, 0.46, 0.85, 0)
  spot.position.set(1.2, 11, 4)
  spot.target.position.set(0.3, 0, 0.6)
  // the knight's portrait: a narrow spot from above, a warm rim from behind it
  const SPOT_KNIGHT = { pos: v3([3.4, 5.6, 5.3]), target: v3([2.5, 0.55, 3.5]), angle: 0.15 }
  const SPOT_BOARD = { pos: v3([1.2, 11, 4]), target: v3([0.3, 0, 0.6]), angle: 0.46 }
  const rim = new THREE.SpotLight('#FFC58F', 0, 0, 0.24, 0.75, 0)
  rim.position.set(1.25, 1.35, 0.6)
  rim.target.position.set(2.5, 0.72, 3.5)
  scene.add(hemi, key, spot, spot.target, rim, rim.target)

  // ground: a shadow catcher so the board sits on the paper
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.13 }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.26
  ground.receiveShadow = true
  scene.add(ground, buildBoard())

  const geo = buildGeometries()
  const mat = buildMaterials()
  const board = new Map<string, THREE.Group>()
  for (const [s, [kind, side]] of Object.entries(START)) {
    const p = makePiece(geo, mat, kind, side)
    p.position.copy(sq(s))
    scene.add(p)
    board.set(s, p)
  }
  const lastFrom = marker(0.28)
  const lastTo = marker(0.42)
  const focus = marker(0.5)
  scene.add(lastFrom, lastTo, focus)

  // ---------------------------------------------------------------- moves
  type Tween = { start: number; dur: number; run: (t: number) => void; end?: () => void }
  let tweens: Tween[] = []
  let shadowsLive = true

  function move(i: number, at: number) {
    const m = LINE[i]
    const piece = board.get(m.from)
    if (!piece) return
    const victim = board.get(m.to)
    board.delete(m.from)
    board.set(m.to, piece)
    const a = sq(m.from)
    const b = sq(m.to)
    const knight = m.san.startsWith('N')
    const lift = knight ? 0.75 : 0.28
    const dur = knight ? 0.62 : 0.5
    tweens.push({
      start: at,
      dur,
      run: (t) => {
        const e = ease(t)
        piece.position.set(a.x + (b.x - a.x) * e, Math.sin(Math.PI * t) * lift, a.z + (b.z - a.z) * e)
      },
      end: () => {
        lastFrom.position.set(a.x, 0.004, a.z)
        lastTo.position.set(b.x, 0.004, b.z)
        lastFrom.visible = lastTo.visible = true
      },
    })
    if (victim)
      tweens.push({
        start: at + dur * 0.45,
        dur: 0.4,
        run: (t) => {
          victim.scale.setScalar(1 - ease(t) * 0.999)
          victim.position.y = -t * 0.3
        },
        end: () => scene.remove(victim),
      })
  }

  // ---------------------------------------------------------------- the opening
  const MOVE_AT = (i: number) => 3.3 + i * 0.5
  const LIT_AT = 7.5
  const LIT_FOR = 1.3
  const END = 9.1
  let T = 0
  let speed = 1
  let played = 0
  let litSent = false
  let lineSent = false
  let mode: 'opening' | 'scroll' = 'opening'
  // while the intro film plays, the board waits in the dark
  let held = !!opts.hold && !opts.reduced

  const mix = (a: number, b: number, t: number) => a + (b - a) * t
  /** r: 0 = only the knight is lit, 1 = the dark board. k: 0 = dark, 1 = the paper page. */
  function lighting(r: number, k: number) {
    scene.background = (scene.background as THREE.Color).copy(DARK_BG).lerp(PAPER_BG, k)
    hemi.intensity = mix(0.015, 0.08, r) + k * 1.05
    key.intensity = mix(0.04, 0.5, r) + k * 1.55
    spot.intensity = mix(3.6, 3.2, r) * (1 - k)
    spot.angle = mix(SPOT_KNIGHT.angle, SPOT_BOARD.angle, r)
    spot.position.lerpVectors(SPOT_KNIGHT.pos, SPOT_BOARD.pos, r)
    spot.target.position.lerpVectors(SPOT_KNIGHT.target, SPOT_BOARD.target, r)
    rim.intensity = 9 * (1 - r)
    rim.visible = r < 1
    scene.environmentIntensity = mix(0.03, 0.12, r) + k * 0.7
  }

  // ---------------------------------------------------------------- shots
  let shotEls: HTMLElement[] = []
  let current: ShotName = 'hero'
  let currentEl: HTMLElement | null = null
  const camPos = v3(OPEN_FROM)
  const camLook = v3(OPEN_LOOK)
  let camShift = 0
  const goalPos = new THREE.Vector3()
  const goalLook = new THREE.Vector3()

  function shotPose(name: ShotName, p: number, narrow: boolean) {
    const s = SHOTS[name]
    const e = opts.reduced ? 0.35 : ease(p)
    goalLook.set(...s.look)
    goalPos.set(...s.from).lerp(v3(s.to), e)
    if (narrow) goalPos.sub(goalLook).multiplyScalar(s.far ?? 1.3).add(goalLook)
    return { shift: s.shift, mark: s.mark }
  }

  /** The shot whose element crosses the middle of the screen (the innermost one wins). */
  function pickShot(vh: number) {
    let best: HTMLElement | null = null
    let bestH = Infinity
    for (const el of shotEls) {
      const r = el.getBoundingClientRect()
      if (r.top <= vh * 0.5 && r.bottom >= vh * 0.5 && r.height < bestH) {
        bestH = r.height
        best = el
      }
    }
    return best
  }

  // ---------------------------------------------------------------- size and loop
  let w = 0
  let h = 0
  function resize() {
    const cw = canvas.clientWidth
    const ch = canvas.clientHeight
    if (cw === w && Math.abs(ch - h) < 120 && w) return
    w = cw
    h = ch
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = w / h < 0.9 ? 40 : 30
    camera.updateProjectionMatrix()
    renderer.shadowMap.needsUpdate = true
  }

  let raf = 0
  let last = performance.now()
  let sentReady = false
  let lastSig = NaN
  let slow = 0
  let lowered = false
  let running = true

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    // the opening runs on real time, so a slow frame rate never slows the game down
    const real = Math.min(1, (now - last) / 1000)
    const dt = Math.min(0.05, real)
    last = now
    resize()
    if (held && sentReady) return
    const narrow = w / h < 0.9
    const vh = innerHeight

    if (mode === 'opening') {
      if (!held) T += real * speed
      if (T >= PORTRAIT_END && !lineSent) {
        lineSent = true
        opts.onEvent({ type: 'line' })
      }
      while (played < LINE.length && T >= MOVE_AT(played)) {
        move(played, MOVE_AT(played))
        opts.onEvent({ type: 'move', i: played })
        played++
      }
      const k = clamp((T - LIT_AT) / LIT_FOR)
      if (k > 0 && !litSent) {
        litSent = true
        opts.onEvent({ type: 'lit' })
      }
      lighting(ease(clamp((T - PORTRAIT_END + 0.2) / (REVEAL_END - PORTRAIT_END + 0.2))), ease(k))
      // the camera follows the keyframes, then rises to the hero view
      const hero = shotPose('hero', 0, narrow)
      const lastKey = OPEN_KEYS[OPEN_KEYS.length - 1]
      const at = (key: (typeof OPEN_KEYS)[number]) => {
        const pos = v3(key.pos)
        const look = v3(key.look)
        const k = narrow ? key.far : key.wide ?? 1
        if (k !== 1) pos.sub(look).multiplyScalar(k).add(look)
        return { pos, look }
      }
      if (T >= lastKey.t) {
        const c = ease(clamp((T - lastKey.t) / (END - lastKey.t)))
        const a = at(lastKey)
        camPos.copy(a.pos).lerp(goalPos, c)
        camLook.copy(a.look).lerp(goalLook, c)
        camShift = hero.shift * c
      } else {
        let i = 0
        while (i < OPEN_KEYS.length - 2 && T >= OPEN_KEYS[i + 1].t) i++
        const k0 = OPEN_KEYS[i]
        const k1 = OPEN_KEYS[i + 1]
        const c = ease(clamp((T - k0.t) / (k1.t - k0.t)))
        const a = at(k0)
        const b = at(k1)
        camPos.copy(a.pos).lerp(b.pos, c)
        camLook.copy(a.look).lerp(b.look, c)
        camShift = narrow ? 0 : mix(k0.shift ?? 0, k1.shift ?? 0, c)
      }
      if (T >= END) {
        mode = 'scroll'
        shadowsLive = false
        renderer.shadowMap.autoUpdate = false
        renderer.shadowMap.needsUpdate = true
        opts.onEvent({ type: 'done' })
      }
    } else {
      const el = pickShot(vh)
      if (el && el !== currentEl) {
        const wasOff = !currentEl || (() => {
          const r = currentEl!.getBoundingClientRect()
          return r.bottom <= 0 || r.top >= vh
        })()
        currentEl = el
        current = el.dataset.shot as ShotName
        const r = el.getBoundingClientRect()
        const s = SHOTS[current]
        const p = s.leave ? clamp(-r.top / r.height) : clamp((vh - r.top) / (vh + r.height))
        const pose = shotPose(current, p, narrow)
        if (wasOff || opts.reduced) {
          camPos.copy(goalPos)
          camLook.copy(goalLook)
          camShift = pose.shift
        }
      }
      if (currentEl) {
        const r = currentEl.getBoundingClientRect()
        const s = SHOTS[current]
        const p = s.leave ? clamp(-r.top / r.height) : clamp((vh - r.top) / (vh + r.height))
        const pose = shotPose(current, p, narrow)
        const k = opts.reduced ? 1 : 1 - Math.exp(-dt * 3.2)
        camPos.lerp(goalPos, k)
        camLook.lerp(goalLook, k)
        camShift += (pose.shift - camShift) * k
        if (pose.mark) {
          const m = sq(pose.mark)
          focus.position.set(m.x, 0.005, m.z)
          focus.visible = true
        } else focus.visible = false
      }
    }

    // tweens
    tweens = tweens.filter((tw) => {
      const t = clamp((T - tw.start) / tw.dur)
      if (t > 0) tw.run(t)
      if (t >= 1) {
        tw.end?.()
        return false
      }
      return true
    })
    if (shadowsLive || tweens.length) renderer.shadowMap.needsUpdate = true

    // nothing moved since the last frame: skip drawing it again
    const sig = camPos.x + camPos.y * 7 + camPos.z * 13 + camLook.x * 17 + camLook.y * 19 + camLook.z * 23 + camShift * 29 + w + h
    if (mode === 'scroll' && sentReady && !tweens.length && Math.abs(sig - lastSig) < 1e-5) return
    lastSig = sig
    // a device that cannot keep up gets fewer pixels, once
    if (mode === 'scroll' && !lowered) {
      slow = slow * 0.95 + (real > 0.045 ? 1 : 0) * 0.05
      if (slow > 0.6) {
        lowered = true
        renderer.setPixelRatio(1)
        w = 0
      }
    }
    camera.position.copy(camPos)
    camera.lookAt(camLook)
    // move the subject sideways (wide screens) or up (phones) to leave room for text
    if (narrow) camera.setViewOffset(w, h, 0, h * 0.13, w, h)
    else camera.setViewOffset(w, h, -w * camShift, 0, w, h)
    renderer.render(scene, camera)
    if (!sentReady) {
      sentReady = true
      opts.onEvent({ type: 'ready' })
    }
  }

  function finishNow() {
    // jump to the end of the opening without animating
    while (played < LINE.length) {
      move(played, -10)
      opts.onEvent({ type: 'move', i: played })
      played++
    }
    T = END
    if (!lineSent) {
      lineSent = true
      opts.onEvent({ type: 'line' })
    }
    tweens.forEach((tw) => {
      tw.run(1)
      tw.end?.()
    })
    tweens = []
    if (!litSent) {
      litSent = true
      opts.onEvent({ type: 'lit' })
    }
    lighting(1, 1)
    mode = 'scroll'
    shadowsLive = false
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
    opts.onEvent({ type: 'done' })
  }

  if (opts.reduced) finishNow()
  raf = requestAnimationFrame(frame)
  // a very slow device never gets stuck in the opening
  let guard = held ? 0 : setTimeout(() => mode === 'opening' && finishNow(), 15000)

  const onVis = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf)
      running = false
    } else if (!running) {
      running = true
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }
  document.addEventListener('visibilitychange', onVis)

  return {
    /** The film has ended: start on the knight, as the film left it, and play the line. */
    begin() {
      if (!held) return
      held = false
      T = PORTRAIT_END - 0.5
      last = performance.now()
      guard = setTimeout(() => mode === 'opening' && finishNow(), 12000)
    },
    /** Play the rest of the opening quickly. */
    skip() {
      if (mode === 'opening') speed = 7
    },
    setShots(els: HTMLElement[]) {
      shotEls = els
    },
    dispose() {
      cancelAnimationFrame(raf)
      clearTimeout(guard)
      document.removeEventListener('visibilitychange', onVis)
      renderer.dispose()
      pmrem.dispose()
    },
  }
}

export type Stage = ReturnType<typeof createStage>
