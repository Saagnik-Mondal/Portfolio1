// Notes, the way content.software does them. Select any text and a black "Explain" pill pops up
// by the selection. Press it and a note opens below the words: a card in a highlighter colour,
// "NOTE 01 · “the words”", that writes for a moment and then types out its explanation, with a
// "Read more" to the full write-up. Notes can be dragged (or moved with the arrow keys), folded
// with −, closed with × or Escape, and copied. The words stay highlighted in the note's colour.
//
// Once, the first time the visitor reaches it, a cursor shows how: it selects a phrase, the pill
// appears, it clicks the pill, and the note opens with a hint to try it. It stops the moment
// the visitor touches the page.
import { explain, type Entry } from '../data/notes'
import { href, writeup } from '../data/writeups'
import { copyText } from './kit'
import { ARROW, PALETTE } from './build'

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const MAX = 160 // longer selections get "Select less"
const FACE = '[•‿•]✎'

let layer: HTMLElement | null = null
const getLayer = () => {
  if (!layer || !layer.isConnected) {
    layer = document.createElement('div')
    layer.className = 'notes-layer'
    document.body.appendChild(layer)
  }
  return layer
}

// ---------------------------------------------------------------- highlights that stay on the words
const canMark = typeof CSS !== 'undefined' && 'highlights' in CSS && typeof Highlight !== 'undefined'
function markRange(i: number, range: Range | null) {
  if (!canMark) return
  const name = `note-${i % PALETTE.length}`
  const h = CSS.highlights.get(name) ?? new Highlight()
  if (range) h.add(range)
  CSS.highlights.set(name, h)
}
function unmarkRange(i: number, range: Range) {
  if (!canMark) return
  CSS.highlights.get(`note-${i % PALETTE.length}`)?.delete(range)
}

// ---------------------------------------------------------------- the note
type Open = { el: HTMLElement; range: Range | null; colour: number }
const notes: Open[] = []
let count = 0

export function openNote(o: { quote: string; colour: number; anchor: DOMRect; entry: Entry; hint?: string; range?: Range | null }) {
  const n = String(++count).padStart(2, '0')
  const w = o.entry.more ? writeup(o.entry.more) : undefined
  const el = document.createElement('aside')
  el.className = 'note'
  el.tabIndex = -1
  el.setAttribute('aria-label', `Note: ${o.quote}`)
  el.style.background = PALETTE[o.colour % PALETTE.length]
  el.innerHTML = `
    <header>
      <button type="button" class="note-handle" aria-expanded="true" aria-label="Note ${n}. Drag, or use the arrow keys to move it."><b>Note ${n}</b><span class="note-q">· “${esc(o.quote)}”</span></button>
      <button type="button" class="note-btn" data-min aria-label="Fold note ${n}">−</button>
      <button type="button" class="note-btn" data-x aria-label="Close note ${n}">×</button>
    </header>
    <div class="note-body" aria-live="polite" data-lenis-prevent>
      <div class="note-wait"><p class="note-face"><span>${FACE}</span><span class="note-trail">_</span></p><p class="note-label">Writing</p></div>
      <p class="note-text"></p>
      ${w ? `<a class="note-read" href="${href(w.slug)}"><span class="note-label">Read more <span aria-hidden="true">→</span></span><span class="note-read-t">${esc(w.title)}</span></a>` : ''}
    </div>
    <footer><p>${o.hint ? esc(o.hint) : `From: ${esc(o.entry.from)}`}</p><button type="button" data-copy aria-label="Copy note ${n}">Copy</button></footer>`
  getLayer().appendChild(el)
  const rec: Open = { el, range: o.range ?? null, colour: o.colour }
  notes.push(rec)
  if (o.range) markRange(o.colour, o.range)

  // measure with the whole text in, so the note can sit above the words if there's no room below
  const text = el.querySelector<HTMLElement>('.note-text')!
  const read = el.querySelector<HTMLElement>('.note-read')
  const foot = el.querySelector<HTMLElement>('footer')!
  const wait = el.querySelector<HTMLElement>('.note-wait')!
  text.textContent = o.entry.text
  wait.hidden = true
  const cw = document.documentElement.clientWidth
  const h = el.offsetHeight
  const left = Math.round(Math.min(Math.max(8, o.anchor.right - el.offsetWidth / 2), cw - el.offsetWidth - 8))
  const below = o.anchor.bottom + 8
  const top = below + h > innerHeight - 8 && o.anchor.top - 8 - h > 64 ? o.anchor.top - 8 - h : below
  el.style.left = `${left + scrollX}px`
  el.style.top = `${top + scrollY}px`
  if (still()) return rec

  text.textContent = ''
  read?.setAttribute('hidden', '')
  foot.hidden = true
  wait.hidden = false
  el.animate([{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'ease-out' })

  // a moment of writing, then the words stream in
  const trail = el.querySelector<HTMLElement>('.note-trail')!
  let t = 0
  const tick = setInterval(() => (trail.textContent = '_'.repeat(1 + (++t % 6))), 90)
  setTimeout(() => {
    clearInterval(tick)
    if (!el.isConnected) return
    wait.hidden = true
    let i = 0
    const full = o.entry.text
    const id = setInterval(() => {
      if (!el.isConnected) return clearInterval(id)
      i = Math.min(full.length, i + 3)
      text.textContent = full.slice(0, i)
      if (i >= full.length) {
        clearInterval(id)
        read?.removeAttribute('hidden')
        foot.hidden = false
      }
    }, 22)
  }, 700 + Math.random() * 400)
  return rec
}

function closeNote(rec: Open) {
  const i = notes.indexOf(rec)
  if (i < 0) return
  notes.splice(i, 1)
  if (rec.range) unmarkRange(rec.colour, rec.range)
  if (still()) return rec.el.remove()
  rec.el.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(0.97)' }], { duration: 160, fill: 'forwards' }).onfinish = () => rec.el.remove()
}
const find = (el: Element | null) => notes.find((n) => n.el === el?.closest('.note'))

// ---------------------------------------------------------------- the Explain pill
function pill(label: string, disabled = false) {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'explain-pill'
  b.textContent = label
  if (disabled) b.setAttribute('aria-disabled', 'true')
  getLayer().appendChild(b)
  return b
}
const lastRect = (r: Range) => {
  const rs = r.getClientRects()
  return rs.length ? rs[rs.length - 1] : r.getBoundingClientRect()
}
function placePill(b: HTMLElement, r: DOMRect) {
  const cw = document.documentElement.clientWidth
  const left = Math.min(Math.max(8, r.right - b.offsetWidth / 2), cw - b.offsetWidth - 8)
  const top = r.bottom + 8 + b.offsetHeight > innerHeight - 8 ? r.top - 8 - b.offsetHeight : r.bottom + 8
  b.style.left = `${left + scrollX}px`
  b.style.top = `${top + scrollY}px`
}

let colourNext = Math.floor(Math.random() * PALETTE.length)

/** Wires up select-to-explain and note controls. Returns a cleanup. */
export function initNotes() {
  let shown: { b: HTMLElement; range: Range } | null = null
  const hide = () => {
    shown?.b.remove()
    shown = null
  }
  const explainable = (r: Range) => {
    const n = r.commonAncestorContainer
    const el = n instanceof Element ? n : n.parentElement
    return !!el && !!el.closest('main') && !el.closest('.note, input, textarea, button, [data-no-explain]')
  }
  const onSelect = () => {
    const s = getSelection()
    if (!s || s.isCollapsed || !s.rangeCount) return hide()
    const range = s.getRangeAt(0)
    const words = s.toString().trim()
    if (words.length < 2 || !explainable(range)) return hide()
    hide()
    const b = pill(words.length > MAX ? 'Select less' : 'Explain', words.length > MAX)
    placePill(b, lastRect(range))
    shown = { b, range: range.cloneRange() }
  }
  let sel = 0
  const onSelectionChange = () => {
    clearTimeout(sel)
    sel = window.setTimeout(onSelect, 220)
  }

  const onClick = (e: MouseEvent) => {
    const t = e.target as HTMLElement
    if (shown && t === shown.b) {
      if (t.getAttribute('aria-disabled')) return
      const { range } = shown
      const quote = range.toString().trim().replace(/\s+/g, ' ')
      const anchor = lastRect(range)
      const node = range.commonAncestorContainer
      const entry = explain(quote, node instanceof Element ? node : node.parentElement)
      hide()
      getSelection()?.removeAllRanges()
      openNote({ quote: quote.length > 60 ? quote.slice(0, 58) + '…' : quote, colour: colourNext++, anchor, entry, range })
      return
    }
    const rec = find(t)
    if (!rec) return
    if (t.closest('[data-x]')) closeNote(rec)
    else if (t.closest('[data-min]')) {
      const min = rec.el.classList.toggle('is-min')
      t.closest('[data-min]')!.textContent = min ? '+' : '−'
      rec.el.querySelector('.note-handle')!.setAttribute('aria-expanded', String(!min))
    } else if (t.closest('[data-copy]')) {
      const b = t.closest<HTMLElement>('[data-copy]')!
      copyText(rec.el.querySelector('.note-text')!.textContent ?? '').then((ok) => {
        b.textContent = ok ? 'Copied' : 'Copy'
        setTimeout(() => (b.textContent = 'Copy'), 1400)
      })
    }
  }
  const onKey = (e: KeyboardEvent) => {
    const rec = find(document.activeElement)
    if (e.key === 'Escape') {
      const last = rec ?? notes[notes.length - 1]
      if (last) closeNote(last)
      hide()
      return
    }
    if (rec && (e.target as HTMLElement).closest('.note-handle') && e.key.startsWith('Arrow')) {
      e.preventDefault()
      const d = e.shiftKey ? 40 : 10
      const dx = e.key === 'ArrowLeft' ? -d : e.key === 'ArrowRight' ? d : 0
      const dy = e.key === 'ArrowUp' ? -d : e.key === 'ArrowDown' ? d : 0
      rec.el.style.left = `${parseFloat(rec.el.style.left) + dx}px`
      rec.el.style.top = `${parseFloat(rec.el.style.top) + dy}px`
    }
  }
  // drag a note by its header
  let drag: { rec: Open; dx: number; dy: number; id: number } | null = null
  const onDown = (e: PointerEvent) => {
    const h = (e.target as HTMLElement).closest<HTMLElement>('.note-handle')
    const rec = h && find(h)
    if (!h || !rec) return
    const r = rec.el.getBoundingClientRect()
    drag = { rec, dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId }
    rec.el.classList.add('is-drag')
    h.setPointerCapture(e.pointerId)
  }
  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    drag.rec.el.style.left = `${e.clientX - drag.dx + scrollX}px`
    drag.rec.el.style.top = `${e.clientY - drag.dy + scrollY}px`
  }
  const onUp = () => {
    drag?.rec.el.classList.remove('is-drag')
    drag = null
  }

  document.addEventListener('selectionchange', onSelectionChange)
  document.addEventListener('click', onClick)
  document.addEventListener('keydown', onKey)
  document.addEventListener('pointerdown', onDown)
  document.addEventListener('pointermove', onMove)
  document.addEventListener('pointerup', onUp)
  return () => {
    document.removeEventListener('selectionchange', onSelectionChange)
    document.removeEventListener('click', onClick)
    document.removeEventListener('keydown', onKey)
    document.removeEventListener('pointerdown', onDown)
    document.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerup', onUp)
    hide()
    notes.slice().forEach(closeNote)
  }
}

// ---------------------------------------------------------------- the one-time demo
/** Finds `phrase` inside `el` as a Range. */
function rangeOf(el: Element, phrase: string) {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const i = n.textContent?.indexOf(phrase) ?? -1
    if (i >= 0) {
      const r = document.createRange()
      r.setStart(n, i)
      r.setEnd(n, i + phrase.length)
      return r
    }
  }
  return null
}

/**
 * Runs the demo on the element marked `data-notes-demo` (its value is the phrase), once, when
 * that part of the page is built and on screen. Returns a cleanup.
 */
export function startNotesDemo() {
  const host = document.querySelector<HTMLElement>('[data-notes-demo]')
  if (!host || still()) return () => {}
  const phrase = host.dataset.notesDemo!
  const section = host.closest('section') ?? host
  let stopped = false
  let ran = false
  let timer = 0
  const parts: Element[] = []
  const unlisten = () => {
    document.removeEventListener('pointerdown', stop, true)
    document.removeEventListener('selectstart', stop, true)
  }
  const stop = () => {
    stopped = true
    parts.forEach((p) => p.remove())
    if (canMark) CSS.highlights.delete('note-demo')
    unlisten()
  }
  const ready = () => {
    if (ran || stopped || !host.hasAttribute('data-built')) return false
    const vh = innerHeight
    const s = section.getBoundingClientRect()
    if (Math.min(s.bottom, vh) - Math.max(s.top, 0) < 0.4 * Math.min(s.height, vh)) return false
    const r = rangeOf(host, phrase)?.getBoundingClientRect()
    return !!r && r.top >= 70 && r.bottom + 64 <= vh
  }
  const check = () => {
    clearTimeout(timer)
    if (ready()) timer = window.setTimeout(run, 300)
  }
  const quiet = () => {
    clearTimeout(timer)
    removeEventListener('scroll', check)
    document.removeEventListener('build:done', check)
  }
  const run = async () => {
    if (!ready()) return
    ran = true
    quiet()
    // the visitor touching the page ends the demo
    document.addEventListener('pointerdown', stop, true)
    document.addEventListener('selectstart', stop, true)
    const range = rangeOf(host, phrase)!
    const tn = range.startContainer as Text
    const a = range.startOffset
    const len = range.endOffset - a
    const colour = colourNext++
    const cur = document.createElement('div')
    cur.className = 'demo-cursor'
    cur.innerHTML = ARROW('#181411', '#F7F2EB')
    getLayer().appendChild(cur)
    parts.push(cur)
    const tr = (x: number, y: number) => `translate(${x + scrollX}px, ${y + scrollY}px)`
    const one = document.createRange()
    one.setStart(tn, a)
    one.setEnd(tn, a + 1)
    const f = one.getBoundingClientRect()
    const start = { x: f.left, y: f.top + f.height / 2 }
    cur.style.transform = tr(start.x, start.y)
    cur.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' })
    await cur
      .animate([{ transform: tr(start.x - 28, start.y + 34) }, { transform: tr(start.x, start.y) }], { duration: 550, easing: 'cubic-bezier(0.33, 1, 0.68, 1)' })
      .finished.catch(() => {})
    if (stopped) return
    const arrow = cur.firstElementChild as SVGElement
    arrow.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.88)' }], { duration: 100, fill: 'forwards' })
    // drag across the phrase, selecting it letter by letter
    const sel = document.createRange()
    sel.setStart(tn, a)
    const t0 = performance.now()
    await new Promise<void>((done) => {
      const step = () => {
        if (stopped) return done()
        const k = Math.min(1, (performance.now() - t0) / 800)
        const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2
        sel.setEnd(tn, a + Math.max(1, Math.round(e * len)))
        if (canMark) CSS.highlights.set('note-demo', new Highlight(sel))
        const r = lastRect(sel)
        cur.style.transform = tr(r.right, r.top + r.height / 2)
        if (k < 1) setTimeout(step, 16)
        else done()
      }
      step()
    })
    if (stopped) return
    arrow.animate([{ transform: 'scale(0.88)' }, { transform: 'scale(1)' }], { duration: 100, fill: 'forwards' })
    const b = pill('Explain')
    b.tabIndex = -1
    b.setAttribute('aria-hidden', 'true')
    b.style.pointerEvents = 'none'
    parts.push(b)
    const end = lastRect(sel)
    placePill(b, end)
    b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 })
    await sleep(200)
    const bt = b.getBoundingClientRect()
    const from = cur.style.transform
    const to = tr(bt.left + bt.width / 2, bt.top + bt.height / 2)
    cur.style.transform = to
    await cur.animate([{ transform: from }, { transform: to }], { duration: 700, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' }).finished.catch(() => {})
    if (stopped) return
    arrow.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.85)' }, { transform: 'scale(1)' }], { duration: 220 })
    await b.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.95)' }, { transform: 'scale(1)' }], { duration: 220 }).finished.catch(() => {})
    if (stopped) return
    if (canMark) CSS.highlights.delete('note-demo')
    b.remove()
    unlisten()
    openNote({ quote: phrase, colour, anchor: end, entry: explain(phrase, host), hint: 'Select any text to try it.', range: sel })
    await sleep(150)
    cur.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = () => cur.remove()
  }
  addEventListener('scroll', check, { passive: true })
  document.addEventListener('build:done', check)
  check()
  return () => {
    stop()
    quiet()
  }
}
