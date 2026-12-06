// The build: the page is put together by agents, once. Each piece of text (`data-type`) is typed
// in, letter by letter, by numbered cursors ("agent 01", "agent 02" …), several at once on a
// long paragraph, each taking a run of words. Chips, tables and windows (`data-block`) are wiped
// in by a cursor dragging across them. Highlights (`data-mark`) are drawn once their words are
// typed. Every cursor pops in, flies over, does its piece and shrinks away.
//
// Like content.software, it happens once: a piece is built the first time it scrolls into view,
// pieces already scrolled past are simply in place, and nothing replays on the way back up.
// The original text nodes are put back afterwards, so React's DOM is left as it was.

export const PALETTE = ['#FFC9A0', '#CDEFB0', '#CFD9FF', '#F7C9DF', '#E4F5A1']
export const ARROW = (fill: string, stroke = '#181411') =>
  `<svg width="13" height="16" viewBox="0 0 13 16"><path d="M1 1v12.5l3.3-3.1 2.2 5 2.1-.9-2.1-4.9H11z" fill="${fill}" stroke="${stroke}" stroke-width="1.1" stroke-linejoin="round"/></svg>`

const EASES = ['cubic-bezier(0.22, 1, 0.36, 1)', 'cubic-bezier(0.65, 0, 0.35, 1)', 'cubic-bezier(0.34, 1.25, 0.64, 1)', 'cubic-bezier(0.45, 0, 0.2, 1)']
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const vary = (v: number, by = 0.35) => v * rand(1 - by, 1 + by)
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const STAGGER = 120 // ms between pieces that come into view together

let count = 0
let colour = Math.floor(Math.random() * PALETTE.length)
let layer: HTMLElement | null = null
const getLayer = () => {
  if (!layer || !layer.isConnected) {
    layer = document.createElement('div')
    layer.className = 'build-layer'
    layer.setAttribute('aria-hidden', 'true')
    document.body.appendChild(layer)
  }
  return layer
}

type Pt = { x: number; y: number }
const at = (r: DOMRect, fx = 1, fy = 0.5): Pt => ({ x: r.left + r.width * fx + scrollX, y: r.top + r.height * fy + scrollY })

/** A numbered agent cursor. `name` overrides the number, e.g. "faq agent". */
export class Agent {
  el: HTMLElement
  inner: HTMLElement
  p: Pt = { x: 0, y: 0 }
  constructor(name?: string) {
    const fill = PALETTE[colour++ % PALETTE.length]
    this.el = document.createElement('div')
    this.el.className = 'agent'
    this.el.innerHTML = `<div class="agent-in">${ARROW(fill)}<span style="background:${fill}">${name ?? `agent ${String(++count).padStart(2, '0')}`}</span></div>`
    this.inner = this.el.firstElementChild as HTMLElement
    getLayer().appendChild(this.el)
  }
  set(p: Pt) {
    this.p = p
    this.el.style.transform = `translate(${p.x}px, ${p.y}px)`
  }
  /** pop in somewhere around the target, then fly to it */
  async arrive(to: Pt, ms = vary(520)) {
    const a = Math.random() * Math.PI * 2
    const d = rand(0.08, 0.4) * Math.max(innerWidth, innerHeight)
    this.set({ x: to.x + Math.cos(a) * d, y: to.y + Math.sin(a) * d })
    this.inner.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 250, easing: 'cubic-bezier(0.34, 1.8, 0.64, 1)' })
    await this.move(to, ms)
  }
  async move(to: Pt, ms: number, easing = EASES[Math.floor(Math.random() * EASES.length)]) {
    const from = this.p
    this.set(to)
    await this.el
      .animate([{ transform: `translate(${from.x}px, ${from.y}px)` }, { transform: `translate(${to.x}px, ${to.y}px)` }], { duration: ms, easing })
      .finished.catch(() => {})
  }
  async press() {
    await this.inner.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.85)' }, { transform: 'scale(1)' }], { duration: 220 }).finished.catch(() => {})
  }
  /** the label shrinks, then the arrow, then it's gone */
  leave(after = 0) {
    const [svg, label] = [this.inner.firstElementChild as Element, this.inner.lastElementChild as Element]
    const o = { duration: vary(170, 0.2), delay: after, easing: 'cubic-bezier(0.55, 0, 1, 0.45)', fill: 'forwards' as const }
    label.animate([{ transform: 'scale(1)' }, { transform: 'scale(0)' }], o)
    svg.animate([{ transform: 'scale(1)' }, { transform: 'scale(0)' }], { ...o, delay: after + rand(40, 80) })
    setTimeout(() => this.el.remove(), after + 380)
  }
}

// ---------------------------------------------------------------- typing
type Leaf = { el: HTMLElement; runs: HTMLElement[][]; restore: [Text, HTMLElement[]][] }

/** Split an element's text into one span per letter, hidden, and group the letters into runs. */
function split(el: HTMLElement): Leaf {
  const texts: Text[] = []
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.textContent?.trim() || n.textContent === ' ') texts.push(n as Text)
  const restore: [Text, HTMLElement[]][] = []
  const chars: HTMLElement[] = []
  for (const t of texts) {
    const spans = Array.from(t.textContent ?? '').map((c) => {
      const s = document.createElement('span')
      s.className = 'bc'
      s.textContent = c
      return s
    })
    if (!spans.length) continue
    t.replaceWith(...spans)
    restore.push([t, spans])
    chars.push(...spans)
  }
  // big headings get shorter runs, so more agents share them
  const big = parseFloat(getComputedStyle(el).fontSize) >= 38
  const [lo, hi] = big ? [8, 16] : [32, 56]
  const runs: HTMLElement[][] = []
  let run: HTMLElement[] = []
  let want = Math.round(rand(lo, hi))
  for (const c of chars) {
    run.push(c)
    if (run.length >= want && c.textContent === ' ') {
      runs.push(run)
      run = []
      want = Math.round(rand(lo, hi))
    }
  }
  if (run.length) runs.push(run)
  return { el, runs, restore }
}

function unsplit(l: Leaf) {
  for (const [t, spans] of l.restore) {
    spans[0].replaceWith(t)
    for (const s of spans.slice(1)) s.remove()
  }
  l.restore = []
}

async function typeRun(run: HTMLElement[], big: boolean) {
  const first = run.find((c) => c.textContent !== ' ') ?? run[0]
  const a = new Agent()
  await a.arrive(at(first.getBoundingClientRect(), 0))
  const step = big ? vary(34, 0.3) : vary(16, 0.3)
  for (const c of run) {
    c.classList.add('on')
    if (c.textContent !== ' ') a.set(at(c.getBoundingClientRect(), 1))
    await sleep(step)
  }
  a.leave(rand(120, 320))
}

async function type(el: HTMLElement) {
  const l = split(el)
  el.setAttribute('data-building', '')
  const big = parseFloat(getComputedStyle(el).fontSize) >= 38
  await Promise.all(l.runs.map((r, i) => sleep(i * vary(110, 0.4)).then(() => typeRun(r, big))))
  // highlights are drawn once their words are in
  el.querySelectorAll<HTMLElement>('[data-mark]').forEach((m, i) => setTimeout(() => m.setAttribute('data-on', ''), 80 + i * 140))
  await sleep(250)
  unsplit(l)
  done(el)
}

// ---------------------------------------------------------------- wiping
async function wipe(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  const a = new Agent()
  await a.arrive(at(r, 0, 0))
  const ms = vary(450, 0.25)
  const r2 = el.getBoundingClientRect()
  el.setAttribute('data-building', '')
  const anim = el.animate([{ clipPath: 'inset(0% 100% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }], { duration: ms, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' })
  await a.move(at(r2, 1, 1), ms, 'cubic-bezier(0.65, 0, 0.35, 1)')
  await anim.finished.catch(() => {})
  done(el)
  a.leave(rand(60, 200))
}

function done(el: HTMLElement) {
  el.removeAttribute('data-building')
  el.setAttribute('data-built', '')
  el.querySelectorAll('[data-mark]').forEach((m) => m.setAttribute('data-on', ''))
  el.dispatchEvent(new CustomEvent('build:done', { bubbles: true }))
}

/** Hides what will be built. Call as early as possible, so nothing flashes. */
export function prepareBuild() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  document.documentElement.classList.add('build-on')
}

/** Starts building. Returns a cleanup. */
export function startBuild() {
  const pieces = [...document.querySelectorAll<HTMLElement>('[data-type],[data-block]')].filter(
    (e) => !e.parentElement?.closest('[data-type],[data-block]') && !e.hasAttribute('data-built'),
  )
  if (!document.documentElement.classList.contains('build-on')) {
    pieces.forEach(done)
    return () => {}
  }
  let dead = false
  const build = (el: HTMLElement) => (el.hasAttribute('data-type') ? type(el) : wipe(el))
  const io = new IntersectionObserver(
    (es) => {
      const seen = es
        .filter((e) => e.isIntersecting)
        .map((e) => e.target as HTMLElement)
        .sort((a, b) => {
          const ra = a.getBoundingClientRect()
          const rb = b.getBoundingClientRect()
          return ra.top - rb.top || ra.left - rb.left
        })
      let t = 0
      for (const el of seen) {
        io.unobserve(el)
        setTimeout(() => !dead && build(el), t + rand(-30, 200))
        t += STAGGER * 2
      }
    },
    { rootMargin: '0px 0px -2% 0px' },
  )
  for (const el of pieces) {
    // already scrolled past: simply in place
    if (el.getBoundingClientRect().bottom < 0) done(el)
    else io.observe(el)
  }
  // jumping far down (a link, the scrollbar) puts everything above in place, like a page that was read
  const onScroll = () => {
    for (const el of pieces) if (!el.hasAttribute('data-built') && !el.hasAttribute('data-building') && el.getBoundingClientRect().bottom < 0) {
      io.unobserve(el)
      done(el)
    }
  }
  addEventListener('scroll', onScroll, { passive: true })
  return () => {
    dead = true
    io.disconnect()
    removeEventListener('scroll', onScroll)
  }
}

/** An agent draws a box over `target`, then `then()` runs (used to open an FAQ). */
export async function boxAndDo(target: HTMLElement, then: () => void, name?: string) {
  const r = target.getBoundingClientRect()
  const box = document.createElement('div')
  box.className = 'agent-box'
  const p = { x: r.left + scrollX - 10, y: r.top + scrollY - 5, w: r.width + 20, h: r.height + 10 }
  Object.assign(box.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.w}px`, height: `${p.h}px` })
  getLayer().appendChild(box)
  const a = new Agent(name)
  await a.arrive({ x: p.x, y: p.y })
  const ms = vary(450, 0.2)
  box.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: ms, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' })
  await a.move({ x: p.x + p.w, y: p.y + p.h }, ms, 'cubic-bezier(0.65, 0, 0.35, 1)')
  await sleep(160)
  await a.press()
  then()
  await sleep(900)
  box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).onfinish = () => box.remove()
  a.leave(100)
}
