import type { ComponentType } from 'react'

/** A live window: a small app, used by the pointer, that starts over when its scene ends. */
export type Demo = {
  title: string
  note: string
  App: ComponentType<{ onEnd: () => void }>
}
