import { Mark } from '../ui/Mark'
import { profile } from '../data/portfolio'
import { EmailChip, useLit } from './Hero'

/** A quiet header: the signature and one way to reach out. It appears once the lights are up. */
export default function Header() {
  const lit = useLit()
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-opacity duration-700 ${lit ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
      <div className="page flex h-16 items-center justify-between gap-6">
        <a href="#top" className="flex items-center gap-3 text-ink" aria-label={profile.name}>
          <span id="logo-mark" className="block h-[38px]">
            <Mark bold className="h-full" />
          </span>
        </a>
        <EmailChip label="Reach out" />
      </div>
    </header>
  )
}
