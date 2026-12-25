import { create } from 'zustand'
import type { HoloCategory, SectionId } from '../config/sections'
import { parseHash } from '../input/hash'

/** What the visitor is looking at inside a view, if anything (plan §4.4). */
export type Focus =
  | { type: 'holo'; category: HoloCategory; index: number; slide: number }
  | { type: 'frame'; index: number }
  | { type: 'tablet' }
  | null

export type HoloFocus = Extract<Focus, { type: 'holo' }>
export type FrameFocus = Extract<Focus, { type: 'frame' }>

/** Where the visitor is in the tour: the part the navigator and the URL hash work on. */
export interface NavSnapshot {
  section: SectionId
  focus: Focus
  /** Highlighted category in the projects hub (keyboard, gamepad, hover). */
  hubIndex: number
  /** Highlighted experience frame on the wall of fame. */
  frameIndex: number
  /** Highlighted question in About. */
  choiceIndex: number
  /** Ids of the About questions already asked. */
  asked: readonly string[]
  /** The About question being answered in the speech callout (null: the greeting). */
  answer: string | null
  /** Highlighted button on the contact tablet (keyboard and gamepad). */
  tabletIndex: number
}

/** waiting: behind the loader. intro: the door sequence. tour: free navigation. */
export type TourMode = 'waiting' | 'intro' | 'tour'

export interface NavState extends NavSnapshot {
  mode: TourMode
  /** A camera move is running; input is ignored until it ends (plus a short cooldown). */
  busy: boolean
  /** performance.now() time before which input is still ignored. */
  cooldownUntil: number
  /** The hologram space the camera is currently in (set by the camera rig at the cut). */
  space: HoloCategory | null
}

export const initialSnapshot: NavSnapshot = {
  section: 'hero',
  focus: null,
  hubIndex: 0,
  frameIndex: 0,
  choiceIndex: 0,
  asked: [],
  answer: null,
  tabletIndex: 0,
}

/**
 * Tour navigation state. Change it through dispatch() in src/input/actions.ts, which
 * applies the lock and the navigator's rules; the camera rig, the scene and the HUD react.
 * A deep link (#projects/web/<slug>) sets the starting point: the intro flies there.
 */
export const useNavStore = create<NavState>()(() => ({
  ...initialSnapshot,
  ...parseHash(window.location.hash),
  mode: 'waiting',
  busy: false,
  cooldownUntil: 0,
  space: null,
}))
