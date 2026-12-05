import { Fragment } from 'react'
import { LINE } from '../chess/line'

/** "1. e4 c5 2. Nf3 Nc6 …" with the move number before each white move. */
export function Notation({ played = LINE.length, from = 0 }: { played?: number; from?: number }) {
  return (
    <span className="font-mono">
      {LINE.slice(from, played).map((m, j) => {
        const i = from + j
        return (
          <Fragment key={i}>
            {j > 0 && ' '}
            <span className="whitespace-nowrap">
              {i % 2 === 0 && <span className="text-ink/35">{i / 2 + 1}. </span>}
              <span className={i === played - 1 ? 'text-signal' : ''}>{m.san}</span>
            </span>
          </Fragment>
        )
      })}
    </span>
  )
}
