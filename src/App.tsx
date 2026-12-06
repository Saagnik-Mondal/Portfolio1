import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import Header from './sections/Header'
import Intro from './intro/Intro'
import Hero from './sections/Hero'
import Projects from './sections/Projects'
import { Code, Contact, Footer, How, Papers } from './sections/Rest'
import Agents from './ui/Agents'
import Swarm from './ui/Swarm'
import { startScroll } from './lib/scroll'

export default function App() {
  useEffect(() => startScroll(), [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="backdrop" aria-hidden>
        <i />
        <i />
        <i />
      </div>
      <Intro />
      <Header />
      <main className="relative">
        <Hero />
        <Projects />
        <How />
        <Code />
        <Papers />
        <Contact />
      </main>
      <Footer />
      <Agents />
      <Swarm />
    </MotionConfig>
  )
}
