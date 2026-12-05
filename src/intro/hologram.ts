// The opening, in three.js: a hologram face is scanned, turns, bursts into particles, the
// particles become Saagnik's signature, and then the signature re-forms as the name in the
// hero, letter by letter, where the real heading takes over. Loaded on its own, after the page.
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { FACE_EDGES, FACE_POS, FACE_TRIS } from './faceMesh'
import { MARK, sampleMark } from './mark'
import type { Hud } from './store'

// the timeline, in seconds
const K = {
  scan0: 0.6,
  scan1: 2.8,
  turn1: 4.1,
  burst: 4.1,
  burst1: 5.0,
  form0: 4.75,
  form1: 6.3,
  flip0: 5.25,
  flip1: 6.45,
  sweep0: 6.4,
  sweep1: 7.05,
  hand: 7.15,
  // the signature becomes the name, a flare runs across it once, then the real heading
  // fades in as the points fade out
  name1: 8.85,
  glow1: 9.65,
  fade1: 10.35,
}
export const LANDMARKS = FACE_POS.length / 3
export const EDGES = FACE_EDGES.length / 2
export const TRIS = FACE_TRIS.length / 3

const AMBER = new THREE.Color('#FF8A3D')

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = (x: number) => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
const outCubic = (x: number) => 1 - (1 - clamp(x)) ** 3
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a))

const VERT = /* glsl */ `
uniform float uTime, uScan, uScatter, uForm, uYaw, uFlip, uSweep, uSize, uPR, uFaceAlpha, uName, uFade, uGlow;
attribute vec3 aMark;
attribute vec3 aName;
attribute vec4 aRnd;
attribute float aKind;
varying float vA;
varying float vHot;
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
float ease(float x) { x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
void main() {
  vec3 face = position;
  vec3 f = rotY(uYaw) * face;
  float rev = clamp((face.y - uScan) / 0.1 + 0.5, 0., 1.);
  float band = 1. - smoothstep(0., 0.09, abs(face.y - uScan));
  float sc = uScatter;
  vec3 dir = normalize(aRnd.xyz * 2. - 1. + 1e-4);
  vec3 p = f + dir * (1.4 + aRnd.w * 5.5) * sc
    + vec3(sin(uTime * .9 + aRnd.x * 40.), cos(uTime * .8 + aRnd.y * 40.), sin(uTime * .7 + aRnd.z * 40.)) * .16 * sc;
  float fe = ease(uForm * 1.35 - aRnd.w * .35);
  vec3 m = rotY(uFlip) * aMark;
  p = mix(p, m, fe);
  // the signature unwinds into the name, left to right, each point arcing towards the camera
  float ne = ease(uName * 1.75 - aName.z * .55 - aRnd.y * .2);
  float arc = sin(ne * 3.14159);
  p = mix(p, vec3(aName.xy, 0.), ne) + vec3((aRnd.x - .5) * .5, (aRnd.w - .5) * .3, .15 + aRnd.z * .5) * arc;
  float sweep = (1. - smoothstep(0., .32, abs(aMark.x - uSweep))) * fe * (1. - ne);
  // the one glow: a band of light running left to right across the formed name
  float glow = (1. - smoothstep(0., .14, abs(aName.z - uGlow))) * ne;
  vHot = max(max(band * (1. - sc) * step(.001, uFaceAlpha), sweep), max(arc * .25, glow));
  float flick = .78 + .22 * sin(uTime * 37. + aRnd.x * 91.);
  float faceA = rev * (aKind > .5 ? 1. : .42) * uFaceAlpha;
  float a = mix(faceA, 1., max(sc, fe));
  // in flight the points thin out, so the cloud stays a stream rather than a glare
  vA = a * flick * mix(1., .7, ne) * (1. - arc * .55) * (1. + glow * 1.4) * (1. - uFade);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  float size = uSize * (aKind > .5 ? 1.9 : 1.) * (1. + vHot * 1.3) * mix(1., .6, ne);
  gl_PointSize = size * uPR * (7. / -mv.z);
  gl_Position = projectionMatrix * mv;
}`

const FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vA;
varying float vHot;
void main() {
  float d = length(gl_PointCoord - .5);
  float a = 1. - smoothstep(.05, .5, d);
  vec3 c = mix(uColor, vec3(1., .93, .82), vHot * .85);
  gl_FragColor = vec4(c, a * vA);
}`

const LINE_VERT = /* glsl */ `
uniform float uYaw, uScan, uScatter, uFaceAlpha;
varying float vA;
varying float vBand;
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
void main() {
  float rev = clamp((position.y - uScan) / 0.1 + 0.5, 0., 1.);
  vBand = 1. - smoothstep(0., 0.12, abs(position.y - uScan));
  vA = rev * (.17 + vBand * .55) * (1. - clamp(uScatter * 2.5, 0., 1.)) * uFaceAlpha;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(rotY(uYaw) * position, 1.);
}`

const LINE_FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vA;
varying float vBand;
void main() { gl_FragColor = vec4(mix(uColor, vec3(1., .93, .82), vBand * .7), vA); }`

const BEAM_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uA;
varying vec2 vUv;
void main() {
  float y = abs(vUv.y - .5);
  float x = smoothstep(0., .18, vUv.x) * smoothstep(1., .82, vUv.x);
  float core = exp(-y * y * 9000.);
  float glow = exp(-y * y * 60.) * .22;
  gl_FragColor = vec4(mix(uColor, vec3(1.), core * .6), (core + glow) * x * uA);
}`

const FINAL = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGlitch: { value: 0 },
    uCA: { value: 0.0025 },
    uLines: { value: 0.1 },
    uFade: { value: 1 },
  },
  vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse;
uniform float uTime, uGlitch, uCA, uLines, uFade;
varying vec2 vUv;
float h(float n) { return fract(sin(n) * 43758.5453); }
void main() {
  vec2 uv = vUv;
  float row = floor(uv.y * 46.);
  float g = step(1. - uGlitch * .4, h(row + floor(uTime * 24.))) * uGlitch;
  uv.x += (h(row * 1.7 + floor(uTime * 30.)) - .5) * .07 * g;
  vec2 dir = uv - .5;
  float ca = uCA + g * .012;
  vec3 c = vec3(texture2D(tDiffuse, uv + dir * ca).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - dir * ca).b);
  c *= 1. - uLines + uLines * sin(vUv.y * 1100.);
  c += (h(dot(vUv, vec2(12.9898, 78.233)) + fract(uTime)) - .5) * .03;
  c *= 1. - .5 * pow(length(dir) * 1.3, 2.);
  gl_FragColor = vec4(c * uFade, 1.);
}`,
}

export type HoloEvents = {
  onFrame: (h: Hud) => void
  /** the signature starts to become the name */
  onHandoff: () => void
  /** the points have formed the name: the real heading can take over */
  onSettled: () => void
}

export async function createHologram(
  canvas: HTMLCanvasElement,
  opts: { play: boolean; events: HoloEvents; name: (n: number) => Promise<Float32Array | null> },
) {
  const narrow = innerWidth < 768
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 1)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)

  // ---- the face: normalised, then sampled over its surface
  const S = 3.6 / 17.66
  const face = new Float32Array(FACE_POS.length)
  for (let i = 0; i < LANDMARKS; i++) {
    face[3 * i] = FACE_POS[3 * i] * S
    face[3 * i + 1] = (FACE_POS[3 * i + 1] + 0.57) * S
    face[3 * i + 2] = (FACE_POS[3 * i + 2] - 2.6) * S
  }
  const areas: number[] = []
  let total = 0
  const v = (i: number) => new THREE.Vector3(face[3 * i], face[3 * i + 1], face[3 * i + 2])
  for (let t = 0; t < TRIS; t++) {
    const a = v(FACE_TRIS[3 * t])
    const b = v(FACE_TRIS[3 * t + 1])
    const c = v(FACE_TRIS[3 * t + 2])
    total += b.sub(a).cross(c.sub(a)).length() / 2
    areas.push(total)
  }
  const SURFACE = narrow ? 7000 : 15000
  const N = SURFACE + LANDMARKS
  const pos = new Float32Array(N * 3)
  const kind = new Float32Array(N)
  const rnd = new Float32Array(N * 4)
  for (let i = 0; i < N; i++) {
    if (i < LANDMARKS) {
      pos.set(face.subarray(3 * i, 3 * i + 3), 3 * i)
      kind[i] = 1
    } else {
      const r = Math.random() * total
      let lo = 0
      let hi = TRIS - 1
      while (lo < hi) {
        const mid = (lo + hi) >> 1
        if (areas[mid] < r) lo = mid + 1
        else hi = mid
      }
      let u = Math.random()
      let w = Math.random()
      if (u + w > 1) (u = 1 - u), (w = 1 - w)
      const [a, b, c] = [FACE_TRIS[3 * lo], FACE_TRIS[3 * lo + 1], FACE_TRIS[3 * lo + 2]]
      for (let k = 0; k < 3; k++) pos[3 * i + k] = face[3 * a + k] + u * (face[3 * b + k] - face[3 * a + k]) + w * (face[3 * c + k] - face[3 * a + k])
    }
    for (let k = 0; k < 4; k++) rnd[4 * i + k] = Math.random()
  }
  const lmY = Array.from({ length: LANDMARKS }, (_, i) => face[3 * i + 1]).sort((a, b) => b - a)
  const faceTop = lmY[0]
  const faceBottom = lmY[LANDMARKS - 1]

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('aKind', new THREE.BufferAttribute(kind, 1))
  geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 4))
  const markAttr = new THREE.BufferAttribute(new Float32Array(N * 3), 3)
  geo.setAttribute('aMark', markAttr)
  const nameAttr = new THREE.BufferAttribute(new Float32Array(N * 3), 3)
  geo.setAttribute('aName', nameAttr)
  const U = {
    uTime: { value: 0 },
    uScan: { value: faceTop + 0.2 },
    uScatter: { value: 0 },
    uForm: { value: 0 },
    uYaw: { value: -0.38 },
    uFlip: { value: Math.PI },
    uSweep: { value: -10 },
    uSize: { value: narrow ? 3.6 : 3.2 },
    uPR: { value: 1 },
    uFaceAlpha: { value: 1 },
    uName: { value: 0 },
    uFade: { value: 0 },
    uGlow: { value: -1 },
    uColor: { value: AMBER },
  }
  const points = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  points.frustumCulled = false
  scene.add(points)

  // the wireframe of the 468 landmarks
  const lpos = new Float32Array(EDGES * 6)
  for (let e = 0; e < EDGES; e++) {
    lpos.set(face.subarray(3 * FACE_EDGES[2 * e], 3 * FACE_EDGES[2 * e] + 3), 6 * e)
    lpos.set(face.subarray(3 * FACE_EDGES[2 * e + 1], 3 * FACE_EDGES[2 * e + 1] + 3), 6 * e + 3)
  }
  const lgeo = new THREE.BufferGeometry()
  lgeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3))
  const lines = new THREE.LineSegments(
    lgeo,
    new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: LINE_VERT,
      fragmentShader: LINE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  lines.frustumCulled = false
  scene.add(lines)

  // the scan beam
  const beamU = { uColor: { value: AMBER }, uA: { value: 0 } }
  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 0.9),
    new THREE.ShaderMaterial({
      uniforms: beamU,
      vertexShader: FINAL.vertexShader,
      fragmentShader: BEAM_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  beam.position.z = 1.2
  scene.add(beam)

  // the shockwave when the face bursts
  const rings = [0, 0.12].map((delay) => {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.985, 1, 160),
      new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
    )
    scene.add(m)
    return { m, delay }
  })

  // ---- post: bloom, then the hologram finish
  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 1, 0.55, 0)
  composer.addPass(bloom)
  const finish = new ShaderPass(FINAL)
  composer.addPass(finish)
  composer.addPass(new OutputPass())

  // ---- size and framing
  let W = 0
  let H = 0
  let visW = 1
  let visH = 1
  let markW = 4
  let markH = 3
  const fit = () => {
    W = innerWidth
    H = innerHeight
    const pr = Math.min(devicePixelRatio || 1, 1.5)
    renderer.setPixelRatio(pr)
    renderer.setSize(W, H, false)
    composer.setPixelRatio(pr)
    composer.setSize(W, H)
    bloom.resolution.set(W / 3, H / 3)
    U.uPR.value = pr
    camera.aspect = W / H
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const dist = Math.max(9, 4.3 / (2 * tan * camera.aspect))
    camera.position.set(0, 0, dist)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
    visH = 2 * tan * dist
    visW = visH * camera.aspect
  }
  fit()

  const placeMark = async () => {
    markW = Math.min(4.6, visW * 0.8, (visH * 0.62 * MARK.w) / MARK.h)
    const { points: mp, height } = await sampleMark(N, markW)
    markH = height
    markAttr.array.set(mp)
    markAttr.needsUpdate = true
  }
  await placeMark()

  /** The name in the hero, as world points at z = 0. */
  let named = false
  const placeName = async () => {
    const pts = await opts.name(N)
    if (!pts) return
    const a = nameAttr.array as Float32Array
    for (let i = 0; i < N; i++) {
      a[3 * i] = (pts[3 * i] - 0.5) * visW
      a[3 * i + 1] = (0.5 - pts[3 * i + 1]) * visH
      a[3 * i + 2] = pts[3 * i + 2]
    }
    nameAttr.needsUpdate = true
    named = true
  }
  if (opts.play) await placeName()

  // ---- the clock
  const born = performance.now()
  let t = opts.play ? 0 : K.fade1
  let handed = !opts.play
  let settled = !opts.play
  let over = !opts.play
  let last = performance.now()
  let raf = 0
  let visible = true

  const status = (t: number) =>
    t < K.scan0
      ? 'INITIALISING'
      : t < K.scan1
        ? 'SCANNING FACE'
        : t < K.turn1
          ? 'MAPPING 3D MESH'
          : t < K.burst1
            ? 'DECONSTRUCTING'
            : t < K.sweep0
              ? 'RECONSTRUCTING'
              : 'IDENTITY CONFIRMED'

  function apply(t: number) {
    U.uTime.value = (performance.now() - born) / 1000
    const scan = smooth(span(t, K.scan0, K.scan1))
    U.uScan.value = faceTop + 0.15 + (faceBottom - faceTop - 0.3) * scan
    U.uFaceAlpha.value = clamp(t / K.scan0) * (t < K.scan0 ? 0.25 + 0.75 * ((t * 13) % 1 > 0.4 ? 1 : 0.2) : 1)
    if (t < K.scan0) U.uScan.value = faceTop + 0.2
    // yaw: a slow drift while scanning, then a turn to show it is 3D
    const yaw =
      t < K.scan1
        ? -0.38 + 0.2 * smooth(span(t, 0, K.scan1))
        : -0.18 + 0.82 * smooth(span(t, K.scan1, K.turn1)) + 0.25 * outCubic(span(t, K.burst, K.burst1))
    U.uYaw.value = yaw
    U.uScatter.value = outCubic(span(t, K.burst, K.burst1))
    U.uForm.value = smooth(span(t, K.form0, K.form1))
    U.uFlip.value = Math.PI * (1 - smooth(span(t, K.flip0, K.flip1)))
    U.uSweep.value = -markW / 2 - 0.6 + (markW + 1.2) * span(t, K.sweep0, K.sweep1)
    // without a name to form (no heading found), the signature simply fades
    U.uName.value = named ? span(t, K.hand, K.name1) : 0
    U.uGlow.value = named && t > K.name1 && t < K.glow1 ? -0.2 + 1.4 * smooth(span(t, K.name1, K.glow1)) : -1
    const fade = smooth(span(t, named ? K.glow1 - 0.15 : K.hand, K.fade1))
    U.uFade.value = fade
    // beam
    beam.position.y = U.uScan.value
    beamU.uA.value = t > K.scan0 && t < K.scan1 + 0.15 ? 1 - span(t, K.scan1, K.scan1 + 0.15) : 0
    // shockwave
    for (const r of rings) {
      const e = span(t, K.burst + r.delay, K.burst + r.delay + 1.1)
      r.m.scale.setScalar(0.2 + outCubic(e) * Math.max(visW, visH) * 0.75)
      ;(r.m.material as THREE.MeshBasicMaterial).opacity = e > 0 && e < 1 ? (1 - e) * 0.85 : 0
    }
    // bloom and glitch: spikes at the burst and the flare
    const spike = (at: number, len: number) => (t >= at && t < at + len ? 1 - (t - at) / len : 0)
    bloom.strength = handed ? (0.8 + 0.7 * Math.sin(Math.PI * span(t, K.name1, K.glow1))) * (1 - fade) : 0.95 + 1.3 * spike(K.burst, 0.7) + 0.9 * spike(K.sweep0 + 0.2, 0.6) + 0.6 * spike(0, K.scan0)
    finish.uniforms.uGlitch.value = handed
      ? 0
      : Math.max(spike(0.1, 0.25), spike(3.05, 0.16), spike(3.72, 0.12), spike(K.burst, 0.3) * 0.8, spike(K.hand - 0.05, 0.2))
    finish.uniforms.uLines.value = handed ? 0.035 : 0.1
    finish.uniforms.uTime.value = U.uTime.value
    // HUD
    if (handed) return
    let lm = 0
    if (t >= K.scan0) {
      if (t >= K.scan1) lm = LANDMARKS
      else while (lm < LANDMARKS && lmY[lm] > U.uScan.value) lm++
    }
    opts.events.onFrame({
      t,
      status: status(t),
      landmarks: lm,
      yaw: (yaw * 180) / Math.PI,
      progress: clamp(t / K.hand),
    })
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.25, (now - last) / 1000)
    last = now
    if (!visible || document.hidden) return
    t += dt
    if (over) return
    if (!handed && t >= K.hand) {
      handed = true
      opts.events.onHandoff()
    }
    if (!settled && t >= K.glow1 - 0.15) {
      settled = true
      opts.events.onSettled()
    }
    apply(t)
    composer.render()
    // once the points have faded there is nothing left to draw
    if (t >= K.fade1) over = true
  }
  raf = requestAnimationFrame(frame)

  const onResize = async () => {
    fit()
    await placeMark()
    if (!handed) await placeName()
  }
  addEventListener('resize', onResize)

  return {
    /** Jump to the moment the signature is finished, just before the handoff. */
    skip() {
      if (!handed && t < K.sweep1 - 0.05) t = K.sweep1 - 0.05
    },
    replay() {
      t = 0
      handed = false
      settled = false
      over = false
      void placeName()
    },
    /** Stop drawing while the hero is off screen. */
    setVisible(v: boolean) {
      visible = v
      last = performance.now()
    },
    dispose() {
      cancelAnimationFrame(raf)
      removeEventListener('resize', onResize)
      geo.dispose()
      lgeo.dispose()
      composer.dispose()
      renderer.dispose()
    },
  }
}

export type Hologram = Awaited<ReturnType<typeof createHologram>>
