import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import Header from './sections/Header'
import Intro from './intro/Intro'
import Hero from './sections/Hero'
import Research from './sections/Research'
import Projects from './sections/Projects'
import { Built, Contact, Experience, Footer, References } from './sections/Rest'
import { startScroll } from './lib/scroll'

export default function App() {
  useEffect(() => startScroll(), [])

  return (
    <MotionConfig reducedMotion="user">
      <Intro />
      <div className="grain" aria-hidden />
      <Header />
      <main className="relative">
        <Hero />
        <Research />
        <Projects />
        <Built />
        <Experience />
        <References />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  )
}
