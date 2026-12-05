// The mark: the same knight profile as the 3D piece.
export const KNIGHT_PATH =
  'M-20 95L15 95Q22 83 11 71Q5 65 10 59.5L27 54.5Q34 53.5 35.5 49.5L28.5 47.2L37 44Q39 40.5 36 38L17 25Q12 20.5 10 18L13 5L4.5 13.5L1 6.5L-7 15C-31 16-41 65-20 95ZM-25 97H25V104H-25Z'

export const Knight = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg viewBox="-44 2 86 104" className={className} fill="currentColor" aria-hidden>
    <path d={KNIGHT_PATH} />
  </svg>
)
