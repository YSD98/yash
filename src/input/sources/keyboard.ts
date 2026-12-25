import { toggleTheme } from '../../shell/theme'
import type { Action, InputSource } from '../actions'

type Dispatch = (action: Action, source: InputSource) => boolean

/**
 * Keyboard (plan §4.4): ↑/↓ move between sections (and through About's questions), ←/→
 * move between items; Enter selects; Esc or Backspace goes back; 1–9 pick an item.
 * Only the wheel, ↑/↓ and vertical swipes move between sections. T toggles light/dark
 * (not navigation, so it works even while the camera is moving).
 */
function keyToAction(event: KeyboardEvent): Action | null {
  switch (event.key) {
    case 'ArrowUp':
      return { type: 'direction', dir: 'up' }
    case 'ArrowDown':
      return { type: 'direction', dir: 'down' }
    case 'ArrowLeft':
      return { type: 'direction', dir: 'left' }
    case 'ArrowRight':
      return { type: 'direction', dir: 'right' }
    case 'Enter':
      return event.repeat ? null : { type: 'select' }
    case 'Escape':
    case 'Backspace':
      return { type: 'back' }
  }
  if (/^[1-9]$/.test(event.key)) return { type: 'pick', index: Number(event.key) - 1 }
  return null
}

export function attachKeyboard(dispatch: Dispatch): () => void {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return // leave browser shortcuts alone
    const target = event.target as HTMLElement | null
    if (target?.closest('input, textarea, select, button, a, [contenteditable="true"]')) return
    if (event.key === 't' || event.key === 'T') {
      event.preventDefault()
      if (!event.repeat) toggleTheme()
      return
    }
    const action = keyToAction(event)
    if (!action) return
    event.preventDefault()
    dispatch(action, 'keyboard')
  }
  window.addEventListener('keydown', onKeyDown)
  return () => window.removeEventListener('keydown', onKeyDown)
}
