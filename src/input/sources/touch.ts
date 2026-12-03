import { toLocalDelta } from '../../shell/device'
import { markSwipe, type Action, type InputSource } from '../actions'

type Dispatch = (action: Action, source: InputSource) => boolean

/** Minimum finger travel (CSS px, in the app's own coordinates) for a swipe. */
const MIN_SWIPE = 50

/**
 * Touch swipes (plan §4.4). Works on the app's own axes, so on a phone held in portrait
 * (app rotated 90°) a swipe along the app's long side still means the same thing.
 * Swiping up moves to the next section, down to the previous one. Swiping left or right
 * acts like the ←/→ keys (items only). Taps are left to the 3D objects.
 */
export function attachTouch(dispatch: Dispatch): () => void {
  let start: { id: number; x: number; y: number } | null = null
  let fingers = 0

  const onDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') return
    fingers += 1
    // A second finger (pinch) cancels the swipe.
    start = fingers === 1 ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null
  }

  const onUp = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') return
    fingers = Math.max(0, fingers - 1)
    if (!start || event.pointerId !== start.id) return
    const { dx, dy } = toLocalDelta(event.clientX - start.x, event.clientY - start.y)
    start = null
    if (Math.max(Math.abs(dx), Math.abs(dy)) < MIN_SWIPE) return
    markSwipe()
    if (Math.abs(dy) >= Math.abs(dx)) {
      // Vertical: next or previous section (or item, inside a project space or a frame).
      dispatch({ type: dy < 0 ? 'next' : 'prev' }, 'touch')
    } else {
      // Horizontal: like ←/→, items only (never a section change).
      dispatch({ type: 'direction', dir: dx < 0 ? 'right' : 'left' }, 'touch')
    }
  }

  const onCancel = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') return
    fingers = Math.max(0, fingers - 1)
    start = null
  }

  window.addEventListener('pointerdown', onDown)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onCancel)
  return () => {
    window.removeEventListener('pointerdown', onDown)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onCancel)
  }
}
