import { MotionConfig } from 'framer-motion'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Work from './components/Work'
import { Experience, Research, Toolkit } from './components/About'
import Contact from './components/Contact'
import { profile } from './data/portfolio'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Nav />
      <main>
        <Hero />
        <Work />
        <Research />
        <Experience />
        <Toolkit />
        <Contact />
      </main>
      <footer className="border-t border-line">
        <div className="page flex flex-wrap items-center justify-between gap-3 py-8 text-sm text-faint">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <a href="#top" className="hover:text-ink">
            Back to top ↑
          </a>
        </div>
      </footer>
    </MotionConfig>
  )
}
