// The signature as a mark, tinted with the text colour (a CSS mask over currentColor).
import type { CSSProperties } from 'react'
import { MARK } from '../intro/mark'

export function Mark({ className = '', style, bold }: { className?: string; style?: CSSProperties; bold?: boolean }) {
  const url = `url(${bold ? MARK.bold : MARK.src})`
  return (
    <span
      aria-hidden
      className={`inline-block bg-current ${className}`}
      style={{
        aspectRatio: `${MARK.w} / ${MARK.h}`,
        WebkitMaskImage: url,
        maskImage: url,
        WebkitMaskSize: '100% 100%',
        maskSize: '100% 100%',
        ...style,
      }}
    />
  )
}
