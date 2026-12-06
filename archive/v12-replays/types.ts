import type { ComponentType } from 'react'

/** A live window: its frames (ms each), the pipeline stage each frame is in, and the view. */
export type Demo = {
  title: string
  note: string
  flow: string[]
  frames: readonly number[]
  stage: readonly number[]
  View: ComponentType<{ f: number }>
}
