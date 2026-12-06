// Agents at work on the page: labelled cursors that glide to words on screen (anything with
// `data-mark`) and highlight them, each in its own colour. They start once the lights are up,
// and stay away when the visitor prefers less motion.
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { motionOK } from '../lib/scroll'
import { useLit } from '../sections/Hero'

const AGENTS = [
  { name: 'retriever', color: '#FFC9A0' },
  { name: 'verifier', color: '#CDEFB0' },
  { name: 'agent', color: '#CFD9FF' },
  { name: 'monitor', color: '#F7C9DF' },
]
const EASE = [0.65, 0, 0.35, 1] as const
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function Cursor({ name, color, start }: { name: string; color: string; start: number }) {
  const [p, setP] = useState({ x: -80, y: -80 })
  useEffect(() => {
    let dead = false
    const mine: HTMLElement[] = []
    const run = async () => {
      await sleep(start)
      while (!dead) {
        // words on screen that no other agent is holding
        const free = [...document.querySelectorAll<HTMLElement>('[data-mark]')].filter((el) => {
          if (el.dataset.by && el.dataset.by !== name) return false
          // not a piece the swarm hasn't brought in yet
          if (el.closest('.swarm-on [data-drop]:not([data-dropped])')) return false
          const r = el.getBoundingClientRect()
          return r.width > 0 && r.top > 70 && r.bottom < innerHeight - 30
        })
        if (!free.length) {
          await sleep(900)
          continue
        }
        const el = free[Math.floor(Math.random() * free.length)]
        const r = el.getClientRects()[0] ?? el.getBoundingClientRect()
        el.dataset.by = name
        setP({ x: r.left + Math.min(r.width * 0.8, r.width - 6) + scrollX, y: r.top + r.height * 0.55 + scrollY })
        await sleep(850)
        if (dead) break
        el.style.setProperty('--hl', color)
        el.setAttribute('data-on', '')
        mine.push(el)
        // each agent keeps two marks at most
        if (mine.length > 2) {
          const old = mine.shift()!
          old.removeAttribute('data-on')
          delete old.dataset.by
        }
        await sleep(1700 + Math.random() * 1600)
      }
    }
    run()
    return () => {
      dead = true
      mine.forEach((el) => {
        el.removeAttribute('data-on')
        delete el.dataset.by
      })
    }
  }, [name, color, start])

  return (
    <motion.div className="pointer-events-none absolute left-0 top-0" initial={false} animate={{ x: p.x, y: p.y }} transition={{ duration: 0.8, ease: EASE }}>
      <svg width="16" height="18" viewBox="0 0 16 18" className="drop-shadow-sm">
        <path d="M1 1 L1 15 L5 11.5 L8 17 L10.5 15.8 L7.6 10.4 L13 10.2 Z" fill={color} stroke="#181411" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
      <span className="absolute left-3.5 top-4 whitespace-nowrap rounded-[3px] px-1.5 py-0.5 font-mono text-[10px] tracking-[0.04em] text-[#181411]" style={{ background: color }}>
        {name}
      </span>
    </motion.div>
  )
}

export default function Agents() {
  const lit = useLit()
  const [n, setN] = useState(0)
  useEffect(() => setN(matchMedia('(max-width: 767px)').matches ? 2 : AGENTS.length), [])
  if (!motionOK || !lit) return null
  return (
    <div aria-hidden className="pointer-events-none absolute left-0 top-0 z-40 h-0 w-full">
      {AGENTS.slice(0, n).map((a, i) => (
        <Cursor key={a.name} {...a} start={600 + i * 900} />
      ))}
    </div>
  )
}
