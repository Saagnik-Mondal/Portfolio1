import { useEffect, useState } from 'react'
import { Mark } from '../ui/Mark'
import { navLinks, profile } from '../data/portfolio'
import { useIntro } from '../intro/store'

/** Fixed header: name and sections. Hidden while the opening plays; light over the dark hero. */
export default function Header() {
  const [solid, setSolid] = useState(false)
  const { phase } = useIntro()
  const shown = phase !== 'intro'
  const [dark, setDark] = useState(true)

  useEffect(() => {
    const on = () => {
      setSolid(scrollY > 40)
      setDark(scrollY < innerHeight - 56)
    }
    on()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => {
      removeEventListener('scroll', on)
      removeEventListener('resize', on)
    }
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[opacity,background-color,border-color] duration-700 ${shown ? 'opacity-100' : 'pointer-events-none opacity-0'} ${
        dark || !solid ? 'border-transparent' : 'border-line bg-paper/80 backdrop-blur-md'
      }`}
    >
      <div className="page flex h-14 items-center justify-between gap-6">
        <a href="#top" className="flex items-center gap-3 text-[14px] font-medium tracking-[-0.01em]" aria-label={profile.name}>
          <span id="logo-mark" className="block h-[40px]" style={{ opacity: phase === 'done' ? 1 : 0 }}>
            <Mark bold className="h-full" />
          </span>
          <span className="hidden sm:inline">{profile.name}</span>
        </a>
        <nav aria-label="Sections" className="hidden items-center gap-7 md:flex">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="text-[13.5px] text-ink/70 transition-colors hover:text-ink">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <a href="#contact" className="btn-solid py-1.5 text-[11px]">
            Contact
          </a>
        </div>
      </div>
    </header>
  )
}
