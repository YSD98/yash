import {
  DESKTOP_MIN_WIDTH,
  HANDHELD_MAX_SHORT_SIDE,
  LAPTOP_MIN_WIDTH,
  type DeviceClass,
} from '../config/devices'
import { flags } from './flags'
import { createSignal } from './signal'

export interface DeviceState {
  deviceClass: DeviceClass
  isHandheld: boolean
  isPortrait: boolean
  isCoarsePointer: boolean
  /** True when a phone is held in portrait: the whole app is CSS-rotated 90° to look landscape. */
  rotated: boolean
  /** Size of the app in its own (possibly rotated) coordinates, in CSS pixels. */
  width: number
  height: number
}

function computeDeviceState(): DeviceState {
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches
  const shortSide = Math.min(window.screen.width, window.screen.height)
  const isHandheld = flags.handheld || (isCoarsePointer && shortSide < HANDHELD_MAX_SHORT_SIDE)
  const isPortrait = window.innerHeight > window.innerWidth
  const rotated = isHandheld && isPortrait

  const deviceClass: DeviceClass = isHandheld
    ? 'handheld'
    : window.innerWidth >= DESKTOP_MIN_WIDTH
      ? 'desktop'
      : window.innerWidth >= LAPTOP_MIN_WIDTH
        ? 'laptop'
        : 'tablet'

  return {
    deviceClass,
    isHandheld,
    isPortrait,
    isCoarsePointer,
    rotated,
    width: rotated ? window.innerHeight : window.innerWidth,
    height: rotated ? window.innerWidth : window.innerHeight,
  }
}

const sameState = (a: DeviceState, b: DeviceState) =>
  (Object.keys(a) as (keyof DeviceState)[]).every((key) => a[key] === b[key])

export const deviceSignal = createSignal<DeviceState>(computeDeviceState())

function apply(state: DeviceState) {
  const root = document.documentElement
  root.toggleAttribute('data-rotated', state.rotated)
  root.dataset.device = state.deviceClass
}

let started = false
/** Starts watching size and orientation changes. Safe to call more than once. */
export function initDevice() {
  apply(deviceSignal.get())
  if (started) return
  started = true

  let frame = 0
  const update = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      const next = computeDeviceState()
      if (sameState(next, deviceSignal.get())) return
      apply(next)
      deviceSignal.set(next)
    })
  }
  window.addEventListener('resize', update)
  window.addEventListener('orientationchange', update)
  document.addEventListener('fullscreenchange', update)
  window.screen.orientation?.addEventListener?.('change', update)
}

/**
 * Converts a screen point (clientX/clientY) into the app's own coordinates.
 * The app shell always sits at the top-left of the window; when rotated 90° clockwise
 * (see #shell in loader.css), local x runs down the screen and local y runs right-to-left.
 */
export function toLocalPoint(clientX: number, clientY: number): { x: number; y: number } {
  if (!deviceSignal.get().rotated) return { x: clientX, y: clientY }
  return { x: clientY, y: window.innerWidth - clientX }
}

/** Converts a movement on screen (for example a swipe) into the app's own coordinates. */
export function toLocalDelta(dx: number, dy: number): { dx: number; dy: number } {
  if (!deviceSignal.get().rotated) return { dx, dy }
  return { dx: dy, dy: -dx }
}
