// The director: one plain pointer that uses each live window the way a person would, like
// content.software's Studio showcase. It doesn't fade things in on a timer. It moves to a real
// button (`data-sc="…"`), presses it, and the app's own click handler does the rest. It types into
// a real text field, letter by letter, at an uneven pace. It stops to read, points at things
// without clicking, and scrolls them into view.
//
// Every wait is paused while the window is off screen, and everything stops when it unmounts.

export class Cancelled extends Error {}
export type Ctl = { dead: boolean; visible: boolean; instant: boolean }

export type Dir = {
  /** stop, as a person would to read */
  wait(ms: number): Promise<void>
  /** move the pointer onto something without clicking */
  point(sc: string): Promise<void>
  /** move, press, and click it for real */
  click(sc: string): Promise<void>
  /** click a text field and type into it; `replace` selects what is there first */
  type(sc: string, text: string, replace?: boolean): Promise<void>
  /** scroll something into the middle of its list */
  scroll(sc: string): Promise<void>
  /** change the app's state (an answer arrives, a tool finishes …) */
  act(fn: () => void): Promise<void>
}
export type Step = { label: string; run: (d: Dir) => Promise<void> }
export const step = (label: string, run: Step['run']): Step => ({ label, run })

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))
// a longer move takes longer, within limits (theirs: 280–760 ms)
const moveMs = (dist: number) => Math.round(Math.min(760, Math.max(280, 220 + dist * 0.55)))
// letters come at an uneven pace, slower after a space and after punctuation
const keyMs = (i: number, ch: string) => {
  const n = 34 + ((i * 37) % 23)
  return ch === ' ' ? n + 30 : /[,.:;?!]/.test(ch) ? n + 70 : n
}

/** Sets a React-controlled field's value so its onChange runs. */
function setValue(el: HTMLInputElement | HTMLTextAreaElement, v: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, v)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}

export function director(root: HTMLElement, pointer: HTMLElement, ctl: Ctl): Dir {
  const pos = { x: 0, y: 0 }
  // The field being typed in is marked, not focused: real focus would take away the visitor's
  // own text selection on the page. The app draws its own caret for a marked field.
  let focused: HTMLElement | null = null
  const blur = () => {
    focused?.removeAttribute('data-sc-focus')
    focused?.removeAttribute('data-sc-selected')
    focused = null
  }
  const check = () => {
    if (ctl.dead) throw new Cancelled()
  }
  const sleep = async (ms: number) => {
    if (ctl.instant) {
      check()
      return frame()
    }
    let left = ms
    while (left > 0) {
      check()
      const t = Math.min(50, left)
      await new Promise((r) => setTimeout(r, t))
      if (ctl.visible) left -= t
    }
    check()
  }
  const place = (x: number, y: number) => {
    pos.x = x
    pos.y = y
    pointer.style.transform = `translate3d(${x}px, ${y}px, 0)`
  }
  const find = async (sc: string) => {
    const t0 = Date.now()
    for (;;) {
      check()
      const el = root.querySelector<HTMLElement>(`[data-sc="${sc}"]`)
      if (el && el.getClientRects().length) return el
      if (Date.now() - t0 > 2500) throw new Error(`demo: nothing with data-sc="${sc}"`)
      await sleep(50)
    }
  }
  const reveal = async (el: HTMLElement, where: 'nearest' | 'center') => {
    let box = el.parentElement
    while (box && box !== root) {
      const s = getComputedStyle(box)
      if (/(auto|scroll)/.test(s.overflowY) && box.scrollHeight > box.clientHeight) break
      box = box.parentElement
    }
    if (!box || box === root) return false
    const b = box.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    let top = box.scrollTop
    if (where === 'center') top += r.top - b.top - (b.height - r.height) / 2
    else if (r.top < b.top + 24) top += r.top - b.top - 24
    else if (r.bottom > b.bottom - 24) top += r.bottom - b.bottom + 24
    else return false
    box.scrollTo({ top: Math.max(0, top), behavior: ctl.instant ? 'instant' : 'smooth' })
    return true
  }
  const moveTo = async (sc: string) => {
    const el = await find(sc)
    if (await reveal(el, 'nearest')) await sleep(360)
    const rr = root.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    // a person aims a little left of the middle of a wide button, not dead centre
    const x = r.left - rr.left + Math.min(r.width / 2, 28 + r.width * 0.18)
    const y = r.top - rr.top + r.height / 2
    if (ctl.instant) {
      place(x, y)
      return el
    }
    if (!pointer.hasAttribute('data-shown')) {
      // first appearance: glide in from the lower right
      place(rr.width * 0.86, rr.height * 0.9)
      pointer.setAttribute('data-shown', '')
    }
    const from = `translate3d(${pos.x}px, ${pos.y}px, 0)`
    const to = `translate3d(${x}px, ${y}px, 0)`
    const a = pointer.animate([{ transform: from }, { transform: to }], { duration: moveMs(Math.hypot(x - pos.x, y - pos.y)), easing: EASE_OUT, fill: 'forwards' })
    await a.finished.catch(() => {})
    place(x, y)
    a.cancel()
    check()
    return el
  }
  const press = async (el: HTMLElement) => {
    blur()
    el.setAttribute('data-sc-pressed', '')
    pointer.setAttribute('data-pressed', '')
    if (!ctl.instant) {
      const dot = document.createElement('span')
      dot.className = 'sc-press'
      root.appendChild(dot)
      const at = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      dot
        .animate([{ transform: `${at} scale(0.4)`, opacity: 0.5 }, { transform: `${at} scale(1.6)`, opacity: 0 }], { duration: 360, easing: 'ease-out' })
        .finished.finally(() => dot.remove())
      await sleep(120)
    }
    el.removeAttribute('data-sc-pressed')
    pointer.removeAttribute('data-pressed')
  }

  return {
    wait: sleep,
    async point(sc) {
      await moveTo(sc)
      await sleep(120)
    },
    async click(sc) {
      const el = await moveTo(sc)
      await press(el)
      check()
      const target = el.matches('button, a, input, textarea, label') ? el : (el.querySelector<HTMLElement>('button, input') ?? el)
      target.click()
      await sleep(220)
    },
    async type(sc, text, replace = false) {
      const el = await moveTo(sc)
      const field = (el.matches('input, textarea') ? el : el.querySelector('input, textarea')) as HTMLInputElement | null
      if (!field) throw new Error(`demo: data-sc="${sc}" is not a text field`)
      await press(el)
      focused = field
      field.setAttribute('data-sc-focus', '')
      const base = replace ? '' : field.value
      if (replace && field.value && !ctl.instant) {
        field.setAttribute('data-sc-selected', '')
        await sleep(260)
        field.removeAttribute('data-sc-selected')
      }
      if (ctl.instant) {
        setValue(field, base + text)
        return
      }
      setValue(field, base)
      for (let i = 0; i < text.length; i++) {
        check()
        setValue(field, base + text.slice(0, i + 1))
        await sleep(keyMs(i, text[i]))
      }
      await sleep(200)
    },
    async scroll(sc) {
      const el = await find(sc)
      await reveal(el, 'center')
      await sleep(520)
    },
    async act(fn) {
      check()
      fn()
      await frame()
      check()
    },
  }
}
