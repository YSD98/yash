import { useNavStore } from '../state/nav'
import { navigate, type Action } from './navigator'

export type { Action } from './navigator'

export type InputSource = 'wheel' | 'touch' | 'keyboard' | 'gamepad' | 'pointer' | 'hash'

/** Called for every action: the HUD devices (phase 7) and the debug overlay listen. */
export type ActionListener = (action: Action, source: InputSource, accepted: boolean) => void

const listeners = new Set<ActionListener>()

export function onAction(listener: ActionListener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Set by the camera rig while the door intro plays; any input skips to its end. */
let introSkipper: (() => void) | null = null
export function setIntroSkipper(skip: (() => void) | null) {
  introSkipper = skip
}

/** Pause after any accepted change, until the camera rig reports a move (if there is one). */
const MIN_COOLDOWN = 120

/**
 * The single entry point for navigation. Applies the transition lock, asks the navigator
 * what the action means here, and updates the store. Returns true if something changed.
 */
export function dispatch(action: Action, source: InputSource): boolean {
  const nav = useNavStore.getState()
  let accepted = false

  if (nav.mode === 'intro') {
    // Any input skips the intro, except hover and address-bar changes.
    if (action.type !== 'highlight' && action.type !== 'route' && introSkipper) {
      introSkipper()
      accepted = true
    }
  } else if (nav.mode === 'tour') {
    const locked = nav.busy || performance.now() < nav.cooldownUntil
    if (!locked || action.type === 'highlight') {
      const result = navigate(nav, action)
      if (result) {
        accepted = true
        const cooldown = Math.max(
          result.cooldown ?? 0,
          action.type === 'highlight' ? 0 : MIN_COOLDOWN,
        )
        useNavStore.setState({
          ...result.patch,
          cooldownUntil: Math.max(nav.cooldownUntil, performance.now() + cooldown),
        })
        if (result.open) window.open(result.open, '_blank', 'noopener,noreferrer')
      }
    }
  }

  listeners.forEach((listener) => listener(action, source, accepted))
  return accepted
}

/**
 * A touch swipe ends with pointerup, and the browser may still send a click to whatever
 * is under the finger. 3D objects call this before acting on a click, so a swipe that
 * happens to end on a button doesn't also press it.
 */
let lastSwipeAt = -Infinity
export const markSwipe = () => {
  lastSwipeAt = performance.now()
}
export const swipeJustHappened = () => performance.now() - lastSwipeAt < 400

/** For onClick handlers on 3D objects and HUD buttons. */
export function dispatchFromPointer(action: Action) {
  if (swipeJustHappened()) return
  dispatch(action, 'pointer')
}
