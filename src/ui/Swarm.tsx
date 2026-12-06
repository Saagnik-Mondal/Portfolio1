// The swarm: when a block of the page (`data-swarm`) scrolls into view, a crowd of labelled
// cursors flies up from below, each carrying a coloured strip, and drops the block's pieces
// (`data-drop`) into place. Then they leave. Built with the DOM and the Web Animations API, so
// a swarm of twenty cursors costs no React renders.
import { useEffect } from 'react'
import { motionOK } from '../lib/scroll'
import { useLit } from '../sections/Hero'

const COLORS = ['#CDEFB0', '#FFC9A0', '#CFD9FF', '#F7C9DF', '#FFF1B8']
const ROLES = ['retriever', 'verifier', 'agent', 'monitor', 'planner']
const OUT = 'cubic-bezier(0.22, 1, 0.36, 1)'
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]

const ARROW =
  '<svg width="14" height="16" viewBox="0 0 16 18"><path d="M1 1 L1 15 L5 11.5 L8 17 L10.5 15.8 L7.6 10.4 L13 10.2 Z" fill="COL" stroke="#181411" stroke-width="1.2" stroke-linejoin="round"/></svg>'

function cursor(layer: HTMLElement, color: string) {
  const el = document.createElement('div')
  el.className = 'swarm-cursor'
  el.innerHTML = `${ARROW.replace('COL', color)}<span style="background:${color}">${pick(ROLES)} ${Math.floor(rand(2, 160))}</span><i style="background:${color};width:${Math.round(rand(34, 110))}px"></i>`
  layer.appendChild(el)
  return el
}

function fly(layer: HTMLElement, block: HTMLElement, many: number) {
  const drops = [...block.querySelectorAll<HTMLElement>('[data-drop]')]
  if (!drops.length) return
  const count = Math.min(many, Math.max(8, Math.round(drops.length * 1.8)))
  const sy = scrollY
  for (let i = 0; i < count; i++) {
    const target = drops[i % drops.length]
    const r = target.getBoundingClientRect()
    const tx = r.left + rand(0.05, 0.85) * r.width + scrollX
    const ty = r.top + rand(0.1, 0.9) * Math.min(r.height, 90) + sy
    const fx = rand(0.05, 0.95) * innerWidth
    const fy = sy + innerHeight + rand(30, 260)
    const color = pick(COLORS)
    const el = cursor(layer, color)
    const delay = i * 34 + rand(0, 60)
    const dur = rand(520, 820)
    const go = el.animate(
      [
        { transform: `translate(${fx}px, ${fy}px)`, opacity: 0 },
        { opacity: 1, offset: 0.15 },
        { transform: `translate(${tx}px, ${ty}px)`, opacity: 1 },
      ],
      { duration: dur, delay, easing: OUT, fill: 'forwards' },
    )
    go.onfinish = () => {
      // the first cursor to reach a piece puts it in place
      if (!target.hasAttribute('data-dropped')) target.setAttribute('data-dropped', '')
      const strip = el.querySelector('i')!
      strip.animate([{ opacity: 1, transform: 'scaleX(1)' }, { opacity: 0, transform: 'scaleX(0.2)' }], { duration: 260, fill: 'forwards' })
      const away = el.animate(
        [
          { transform: `translate(${tx}px, ${ty}px)`, opacity: 1 },
          { transform: `translate(${tx + rand(-160, 160)}px, ${ty - rand(120, 300)}px)`, opacity: 0 },
        ],
        { duration: rand(500, 750), delay: rand(120, 380), easing: 'cubic-bezier(0.55, 0, 0.75, 0)', fill: 'forwards' },
      )
      away.onfinish = () => el.remove()
    }
  }
}

export default function Swarm() {
  const lit = useLit()
  useEffect(() => {
    const root = document.documentElement
    if (!motionOK) return
    // pieces wait, hidden, for their cursors; ones above the screen are simply in place
    root.classList.add('swarm-on')
    const blocks = [...document.querySelectorAll<HTMLElement>('[data-swarm]')]
    const place = (b: HTMLElement) => b.querySelectorAll('[data-drop]').forEach((d) => d.setAttribute('data-dropped', ''))
    if (!lit) return
    blocks.forEach((b) => b.getBoundingClientRect().bottom < 0 && place(b))

    const layer = document.createElement('div')
    layer.className = 'swarm'
    layer.setAttribute('aria-hidden', '')
    document.body.appendChild(layer)
    const many = matchMedia('(max-width: 767px)').matches ? 9 : 20
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return
          io.unobserve(e.target)
          fly(layer, e.target as HTMLElement, many)
        }),
      { rootMargin: '0px 0px -22% 0px' },
    )
    blocks.forEach((b) => b.getBoundingClientRect().bottom >= 0 && io.observe(b))
    // never leave a piece hidden for long, whatever happens to its cursor
    const safety = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return
          safety.unobserve(e.target)
          setTimeout(() => place(e.target as HTMLElement), 2600)
        }),
      { rootMargin: '0px 0px -22% 0px' },
    )
    blocks.forEach((b) => safety.observe(b))
    return () => {
      io.disconnect()
      safety.disconnect()
      layer.remove()
    }
  }, [lit])
  return null
}
