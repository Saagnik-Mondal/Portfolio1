// The hero board: the knight's tour drawn jump by jump, in SVG. No images.
import { useState } from 'react'
import { KNIGHT_PATH } from '../ui/Knight'
import { play, useTour } from './store'
import { squareName } from './tour'

const S = 100 // one square, in SVG units
const cx = (i: number) => (i % 8) * S + S / 2
const cy = (i: number) => (7 - (i >> 3)) * S + S / 2

export default function Board({ className = '' }: { className?: string }) {
  const { phase, path, p } = useTour()
  const [hover, setHover] = useState(-1)
  const done = phase === 'done'
  const n = Math.floor(p)
  const f = p - n
  const a = path[n]
  const b = path[Math.min(63, n + 1)]
  // the knight between two squares, with a small hop
  const kx = cx(a) + (cx(b) - cx(a)) * f
  const ky = cy(a) + (cy(b) - cy(a)) * f - Math.sin(Math.PI * f) * 26
  const line = path
    .slice(0, n + 1)
    .map((s) => `${cx(s)},${cy(s)}`)
    .concat(f > 0 ? [`${cx(a) + (cx(b) - cx(a)) * f},${cy(a) + (cy(b) - cy(a)) * f}`] : [])
    .join(' ')

  return (
    <svg
      viewBox="-34 -4 838 838"
      className={`block h-auto w-full select-none ${className}`}
      role="img"
      aria-label={`A knight's tour from ${squareName(path[0])}: the knight visits all 64 squares once.`}
    >
      <rect x={0} y={0} width={8 * S} height={8 * S} fill="#FBFAF7" />
      {Array.from({ length: 64 }, (_, i) => {
        const x = (i % 8) * S
        const y = (7 - (i >> 3)) * S
        const dark = ((i % 8) + (i >> 3)) % 2 === 0
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={S}
            height={S}
            fill={hover === i ? 'rgba(255,79,0,0.12)' : dark ? 'rgba(18,18,18,0.06)' : 'rgba(18,18,18,0)'}
            className={done ? 'cursor-pointer' : undefined}
            onPointerEnter={() => done && setHover(i)}
            onPointerLeave={() => setHover(-1)}
            onClick={() => done && play(i, 1700)}
          />
        )
      })}
      <rect x={0} y={0} width={8 * S} height={8 * S} fill="none" stroke="rgba(18,18,18,0.55)" strokeWidth={1.5} pointerEvents="none" />
      {/* coordinates */}
      {Array.from({ length: 8 }, (_, k) => (
        <g key={k} className="font-mono" fontSize={19} fill="rgba(18,18,18,0.45)" pointerEvents="none">
          <text x={k * S + S / 2} y={830} textAnchor="middle">
            {'abcdefgh'[k]}
          </text>
          <text x={-17} y={(7 - k) * S + S / 2 + 7} textAnchor="middle">
            {k + 1}
          </text>
        </g>
      ))}
      {/* the move number on every square the knight has visited */}
      <g className="font-mono" fontSize={17} textAnchor="middle" pointerEvents="none">
        {path.slice(0, n + 1).map((s, k) => (
          <text key={s} x={cx(s) + 30} y={cy(s) - 24} fill={k === 0 ? '#FF4F00' : 'rgba(18,18,18,0.4)'}>
            {k + 1}
          </text>
        ))}
      </g>
      <polyline
        points={line}
        fill="none"
        stroke="#121212"
        strokeOpacity={done ? 0.7 : 0.9}
        strokeWidth={2.6}
        strokeLinejoin="round"
        strokeLinecap="round"
        pointerEvents="none"
      />
      <g pointerEvents="none">
        {path.slice(0, n + 1).map((s) => (
          <circle key={s} cx={cx(s)} cy={cy(s)} r={4.5} fill="#121212" />
        ))}
        <circle cx={cx(path[0])} cy={cy(path[0])} r={13} fill="none" stroke="#FF4F00" strokeWidth={3} />
      </g>
      {/* the knight itself */}
      <g transform={`translate(${kx} ${ky}) scale(0.62) translate(0 -54)`} pointerEvents="none">
        <path d={KNIGHT_PATH} fill="#FF4F00" stroke="#F2EFE9" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round" />
      </g>
      {done && hover >= 0 && (
        <text x={cx(hover)} y={cy(hover) + 36} textAnchor="middle" className="font-mono" fontSize={17} fill="#FF4F00" pointerEvents="none">
          solve from {squareName(hover)}
        </text>
      )}
    </svg>
  )
}
