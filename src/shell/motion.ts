import { flags } from './flags'
import { createSignal } from './signal'

/**
 * True when the visitor asked for reduced motion (or with ?reducedmotion). Camera moves
 * then become short cross-fades and the idle parallax is switched off (plan §4.4).
 */
const query = window.matchMedia('(prefers-reduced-motion: reduce)')

export const reducedMotionSignal = createSignal(flags.reducedMotion || query.matches)

query.addEventListener('change', (event) => {
  if (!flags.reducedMotion) reducedMotionSignal.set(event.matches)
})
