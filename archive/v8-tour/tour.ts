// The knight's tour: visit all 64 squares once, with knight jumps only.
// Squares are 0..63: file = i % 8 (a..h), rank = i >> 3 (1..8).

const JUMPS = [
  [1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2],
] as const

/** The squares a knight on `i` can jump to. */
export function jumps(i: number): number[] {
  const f = i % 8
  const r = i >> 3
  const out: number[] = []
  for (const [df, dr] of JUMPS) {
    const nf = f + df
    const nr = r + dr
    if (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) out.push(nr * 8 + nf)
  }
  return out
}

const NEXT = Array.from({ length: 64 }, (_, i) => jumps(i))
// distance from the centre, for breaking ties: prefer the edge first
const EDGE = Array.from({ length: 64 }, (_, i) => Math.abs((i % 8) - 3.5) + Math.abs((i >> 3) - 3.5))

/**
 * Warnsdorff's rule: always jump to the square with the fewest onward jumps.
 * Ties go to the square nearer the edge. If the rule ever walks into a dead end,
 * it backs up and tries the next square (this almost never happens).
 */
export function solveTour(start: number): number[] {
  const seen = new Uint8Array(64)
  const path = [start]
  seen[start] = 1
  const free = (s: number) => {
    let n = 0
    for (const t of NEXT[s]) if (!seen[t]) n++
    return n
  }
  const order = (s: number) =>
    NEXT[s]
      .filter((t) => !seen[t])
      .sort((a, b) => free(a) - free(b) || EDGE[b] - EDGE[a] || a - b)
  const stack: number[][] = [order(start)]
  while (path.length < 64) {
    const options = stack[stack.length - 1]
    if (!options.length) {
      // dead end: step back
      stack.pop()
      seen[path.pop()!] = 0
      if (!path.length) throw new Error('no tour')
      continue
    }
    const t = options.shift()!
    seen[t] = 1
    path.push(t)
    stack.push(order(t))
  }
  return path
}

/**
 * Time the solver on this device. Browser clocks are coarse, so it solves the tour
 * again and again for at least 8 ms and reports the mean time of one solve.
 */
export function timeTour(start: number): { ms: number; runs: number } {
  let runs = 0
  const t0 = performance.now()
  let t = t0
  while ((t - t0 < 8 || runs < 20) && runs < 5000) {
    solveTour(start)
    runs++
    t = performance.now()
  }
  return { ms: (t - t0) / runs, runs }
}

export const squareName = (i: number) => 'abcdefgh'[i % 8] + ((i >> 3) + 1)
export const G1 = 6

/** "21 µs" or "0.41 ms" */
export function fmtTime(ms: number) {
  if (ms < 0.1) return `${Math.max(1, Math.round(ms * 1000))} µs`
  if (ms < 10) return `${ms.toFixed(2)} ms`
  return `${Math.round(ms)} ms`
}
