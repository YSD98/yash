import { createSignal } from '../shell/signal'

/**
 * The link between the 2D loader and the 3D app. Both sides import this module, so it
 * must stay tiny. State signals are used instead of events, so nothing is missed if one
 * side subscribes late.
 */
export const loaderBus = {
  /** Asset loading progress, reported by the app from drei's useProgress. */
  assets: createSignal({ loaded: 0, total: 0 }),
  /** Set by the app once the first frame is drawn and shaders are compiled. */
  ready: createSignal(false),
  /** Set by the loader when the visitor presses Enter; the app starts the intro. */
  entered: createSignal(false),
}
