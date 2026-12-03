import type { Action, InputSource } from '../actions'

type Dispatch = (action: Action, source: InputSource) => boolean

const DEADZONE = 0.55
const REPEAT_DELAY = 420
const REPEAT_EVERY = 180

/**
 * Buttons of the "standard" gamepad layout (Xbox, PlayStation and most others):
 * A select, B back, Start skip, D-pad directions (the same as the arrow keys: up/down
 * move between sections, left/right between items).
 */
const BUTTONS: Record<number, Action> = {
  0: { type: 'select' },
  1: { type: 'back' },
  9: { type: 'skip' },
  12: { type: 'direction', dir: 'up' },
  13: { type: 'direction', dir: 'down' },
  14: { type: 'direction', dir: 'left' },
  15: { type: 'direction', dir: 'right' },
}
/** Held directions repeat, like a held arrow key. */
const REPEATS = new Set([12, 13, 14, 15])

/**
 * Gamepad API (plan §4.4). Polls only while a pad is connected. The left stick acts as
 * the D-pad. Browsers expose a pad only after its first button press.
 */
export function attachGamepad(dispatch: Dispatch): () => void {
  let frame = 0
  let polling = false
  const held = new Map<number, { since: number; last: number }>()

  const pressedButtons = (): Set<number> => {
    const pressed = new Set<number>()
    for (const pad of navigator.getGamepads?.() ?? []) {
      if (!pad?.connected) continue
      pad.buttons.forEach((button, index) => {
        if (button.pressed && index in BUTTONS) pressed.add(index)
      })
      const [x = 0, y = 0] = pad.axes
      if (y < -DEADZONE) pressed.add(12)
      if (y > DEADZONE) pressed.add(13)
      if (x < -DEADZONE) pressed.add(14)
      if (x > DEADZONE) pressed.add(15)
    }
    return pressed
  }

  const poll = () => {
    frame = requestAnimationFrame(poll)
    const now = performance.now()
    const pressed = pressedButtons()
    for (const index of pressed) {
      const state = held.get(index)
      if (!state) {
        held.set(index, { since: now, last: now })
        dispatch(BUTTONS[index], 'gamepad')
      } else if (
        REPEATS.has(index) &&
        now - state.since > REPEAT_DELAY &&
        now - state.last > REPEAT_EVERY
      ) {
        state.last = now
        dispatch(BUTTONS[index], 'gamepad')
      }
    }
    for (const index of held.keys()) if (!pressed.has(index)) held.delete(index)
  }

  const anyConnected = () => (navigator.getGamepads?.() ?? []).some((pad) => pad?.connected)
  const start = () => {
    if (polling) return
    polling = true
    // Buttons already held when the pad appears (the press that woke it) don't count.
    for (const index of pressedButtons()) held.set(index, { since: Infinity, last: Infinity })
    frame = requestAnimationFrame(poll)
  }
  const stop = () => {
    polling = false
    cancelAnimationFrame(frame)
    held.clear()
  }
  const onConnected = () => start()
  const onDisconnected = () => {
    if (!anyConnected()) stop()
  }

  window.addEventListener('gamepadconnected', onConnected)
  window.addEventListener('gamepaddisconnected', onDisconnected)
  if (anyConnected()) start()
  return () => {
    window.removeEventListener('gamepadconnected', onConnected)
    window.removeEventListener('gamepaddisconnected', onDisconnected)
    stop()
  }
}
