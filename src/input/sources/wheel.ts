import type { Action, InputSource } from '../actions'

type Dispatch = (action: Action, source: InputSource) => boolean

/** Scroll distance (CSS px) that counts as one step. */
const THRESHOLD = 40
/** The gesture ends after this long without wheel events. */
const QUIET_MS = 200

/**
 * Mouse wheel and trackpad (plan §4.4). The delta builds up until it passes a threshold,
 * then one step fires and the source waits for the gesture to end. So a trackpad's long
 * coasting scroll counts as one step, while each separate mouse-wheel notch still counts.
 */
export function attachWheel(dispatch: Dispatch): () => void {
  let accumulated = 0
  let horizontal = false
  let armed = true
  let quietTimer = 0

  const onWheel = (event: WheelEvent) => {
    if (event.ctrlKey) return // pinch-zoom on trackpads
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
    const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY)
    const delta = (sideways ? event.deltaX : event.deltaY) * scale

    window.clearTimeout(quietTimer)
    quietTimer = window.setTimeout(() => {
      armed = true
      accumulated = 0
    }, QUIET_MS)

    if (!armed || delta === 0) return
    if (sideways !== horizontal || Math.sign(delta) !== Math.sign(accumulated)) accumulated = 0
    horizontal = sideways
    accumulated += delta
    if (Math.abs(accumulated) < THRESHOLD) return

    // Vertical scrolling moves between sections; sideways scrolling (trackpads) acts like
    // the ←/→ keys and only moves between items.
    if (horizontal) {
      dispatch({ type: 'direction', dir: accumulated > 0 ? 'right' : 'left' }, 'wheel')
    } else {
      dispatch({ type: accumulated > 0 ? 'next' : 'prev' }, 'wheel')
    }
    armed = false
    accumulated = 0
  }

  window.addEventListener('wheel', onWheel, { passive: true })
  return () => {
    window.removeEventListener('wheel', onWheel)
    window.clearTimeout(quietTimer)
  }
}
