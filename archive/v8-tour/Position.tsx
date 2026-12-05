// A small diagram of the Accelerated Dragon after a given number of moves, in text glyphs.
import { LINE } from '../chess/line'

const START = ['rnbqkbnr', 'pppppppp', '8', '8', '8', '8', 'PPPPPPPP', 'RNBQKBNR'] // rank 8 first
const GLYPH: Record<string, string> = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
}
const idx = (sq: string) => (sq.charCodeAt(0) - 97) + (Number(sq[1]) - 1) * 8

function after(ply: number) {
  const b: string[] = Array(64).fill('')
  START.forEach((row, k) => {
    if (row === '8') return
    ;[...row].forEach((c, f) => (b[(7 - k) * 8 + f] = c))
  })
  for (const m of LINE.slice(0, ply)) {
    b[idx(m.to)] = b[idx(m.from)]
    b[idx(m.from)] = ''
  }
  return b
}

export default function Position({ ply, className = '' }: { ply: number; className?: string }) {
  const b = after(ply)
  const last = ply > 0 ? LINE[ply - 1] : null
  const hot = last ? [idx(last.from), idx(last.to)] : []
  return (
    <div className={`grid aspect-square grid-cols-8 border border-ink/50 ${className}`} role="img" aria-label={`The position after ${ply / 2} moves`}>
      {Array.from({ length: 64 }, (_, k) => {
        const i = (7 - Math.floor(k / 8)) * 8 + (k % 8)
        const dark = ((i % 8) + (i >> 3)) % 2 === 0
        const c = b[i]
        return (
          <span
            key={k}
            className={`flex items-center justify-center text-[clamp(13px,1.45vw,21px)] leading-none ${
              hot.includes(i) ? 'bg-signal/20' : dark ? 'bg-ink/[0.07]' : 'bg-card'
            }`}
          >
            {c && <span className="text-ink">{GLYPH[c] + '︎'}</span>}
          </span>
        )
      })}
    </div>
  )
}
