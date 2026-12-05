// Turns MediaPipe's canonical face model (vendor/mediapipe, Apache-2.0) into a small TS
// module: 468 vertex positions and the unique edges of its 898 triangles.
import { readFileSync, writeFileSync } from 'node:fs'

const src = process.argv[2]
const out = process.argv[3]
const v = []
const edges = new Set()
const tris = []
for (const line of readFileSync(src, 'utf8').split('\n')) {
  const p = line.trim().split(/\s+/)
  if (p[0] === 'v') v.push(p.slice(1, 4).map(Number))
  if (p[0] === 'f') {
    const ids = p.slice(1).map((s) => Number(s.split('/')[0]) - 1)
    tris.push(...ids.slice(0, 3))
    for (let i = 0; i < ids.length; i++) {
      const a = ids[i]
      const b = ids[(i + 1) % ids.length]
      edges.add(a < b ? `${a},${b}` : `${b},${a}`)
    }
  }
}
const pos = v.flat().map((n) => Math.round(n * 1000) / 1000)
const e = [...edges].flatMap((s) => s.split(',').map(Number))
writeFileSync(
  out,
  `// MediaPipe canonical face model: 468 points, ${edges.size} edges.\n` +
    `// From github.com/google-ai-edge/mediapipe (Apache License 2.0). Made by scripts/face-mesh.mjs.\n` +
    `export const FACE_POS = new Float32Array([${pos.join(',')}])\n` +
    `export const FACE_EDGES = new Uint16Array([${e.join(',')}])\n` +
    `export const FACE_TRIS = new Uint16Array([${tris.join(',')}])\n`,
)
writeFileSync(
  out.replace(/faceMesh\.ts$/, 'counts.ts'),
  `// The size of the face mesh, for the HUD (kept apart so the page does not load the mesh).\n` +
    `export const LANDMARKS = ${v.length}\nexport const EDGES = ${edges.size}\nexport const TRIS = ${tris.length / 3}\n`,
)
console.log(v.length, 'points', edges.size, 'edges', tris.length / 3, 'triangles')
