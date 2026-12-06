import { Mark } from '../ui/Mark'
import { profile } from '../data/portfolio'
import { PALETTE } from '../ui/build'
import { EmailChip, useLit } from './Hero'

/** The signature and one way to reach out, each on its own solid chip, like content.software's
 *  nav: the bar itself is see-through and lets clicks pass, so the page slides behind the chips
 *  instead of the signature's strokes landing on top of the text. */
export default function Header({ home = true }: { home?: boolean }) {
  const lit = useLit()
  return (
    <header className={`pointer-events-none fixed inset-x-0 top-0 z-50 transition-opacity duration-700 ${lit ? 'opacity-100' : 'opacity-0'}`}>
      <div className="page flex items-center justify-between gap-6 pt-4">
        <a
          href={home ? '#top' : '/'}
          className={`-mx-2 flex items-center rounded-[4px] px-2 py-1 text-ink ${lit ? 'pointer-events-auto' : ''}`}
          style={{ background: PALETTE[4] }}
          aria-label={profile.name}
        >
          <span id="logo-mark" className="block h-[30px]">
            <Mark bold className="h-full" />
          </span>
        </a>
        <span className={lit ? 'pointer-events-auto' : ''}>
          <EmailChip label="Reach out" />
        </span>
      </div>
    </header>
  )
}
