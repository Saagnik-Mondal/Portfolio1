import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import Header from './sections/Header'
import Intro from './intro/Intro'
import Hero, { useLit } from './sections/Hero'
import Projects from './sections/Projects'
import { Code, Contact, Faqs, Footer, How, Papers, Writeups } from './sections/Rest'
import Article from './pages/Article'
import Notes, { filterInfo, type Filter } from './pages/Notes'
import { writeup } from './data/writeups'
import { setIntro } from './intro/store'
import { startScroll } from './lib/scroll'
import { prepareBuild, startBuild } from './ui/build'
import { initNotes, startNotesDemo } from './ui/notes'

// /notes/ and its pages skip the opening and aren't built by agents:
//   /notes/                    every note
//   /notes/category/<slug>/    one category
//   /notes/topic/<slug>/       one topic
//   /notes/<slug>/             one note
const path = location.pathname
const m = path.match(/^\/notes\/(?:(category|topic)\/)?([^/]+)\/?$/)
const list: Filter | undefined = /^\/notes\/?$/.test(path)
  ? { by: 'all' }
  : m?.[1]
    ? { by: m[1] as 'category' | 'topic', slug: m[2] }
    : undefined
const listOK = list && filterInfo(list) ? list : undefined
const page = !m?.[1] && m?.[2] ? writeup(m[2]) : undefined
const sub = !!(page || listOK)
if (sub) setIntro({ phase: 'done' })
else prepareBuild()

export default function App() {
  const lit = useLit()
  useEffect(() => startScroll(), [])
  useEffect(() => initNotes(), [])
  useEffect(() => {
    if (sub || !lit) return
    const stopBuild = startBuild()
    const stopDemo = startNotesDemo()
    return () => {
      stopBuild()
      stopDemo()
    }
  }, [lit])

  return (
    <MotionConfig reducedMotion="user">
      <div className="backdrop" aria-hidden>
        <i />
        <i />
        <i />
      </div>
      {sub ? (
        <>
          <Header home={false} />
          {page ? <Article w={page} /> : <Notes f={listOK!} />}
        </>
      ) : (
        <>
          <Intro />
          <Header home />
          <main className="relative">
            <Hero />
            <Projects />
            <How />
            <Code />
            <Papers />
            <Writeups />
            <Faqs />
            <Contact />
          </main>
        </>
      )}
      <Footer />
    </MotionConfig>
  )
}
