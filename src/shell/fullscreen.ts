import { createSignal } from './signal'

type WebkitDocument = Document & {
  webkitFullscreenEnabled?: boolean
  webkitFullscreenElement?: Element | null
  webkitExitFullscreen?: () => Promise<void> | void
}
type WebkitElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void }
type LockableOrientation = ScreenOrientation & { lock?: (orientation: string) => Promise<void> }

const doc = document as WebkitDocument

/** iPhone/iPod: web pages cannot go full screen there; "Add to Home Screen" is the way. */
export const isIOSPhone = /iPhone|iPod/.test(navigator.userAgent)

/** Already running as an installed web app (opened from the Home Screen). */
export const isStandalone =
  window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

export function fullscreenSupported(): boolean {
  return Boolean(document.fullscreenEnabled || doc.webkitFullscreenEnabled)
}

function readIsFullscreen(): boolean {
  return Boolean(document.fullscreenElement || doc.webkitFullscreenElement)
}

export const fullscreenSignal = createSignal(readIsFullscreen())
const sync = () => fullscreenSignal.set(readIsFullscreen())
document.addEventListener('fullscreenchange', sync)
document.addEventListener('webkitfullscreenchange', sync)

/**
 * Enters full screen, then tries to lock landscape. Must be called straight from a
 * tap or click handler: browsers only allow full screen in response to a user gesture.
 */
export async function enterFullscreen(): Promise<boolean> {
  const el = document.documentElement as WebkitElement
  try {
    if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' })
    else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen()
    else return false
  } catch {
    return false
  }
  try {
    await (window.screen.orientation as LockableOrientation | undefined)?.lock?.('landscape')
  } catch {
    // iPadOS and desktop browsers refuse the lock; the CSS rotation still covers phones.
  }
  return true
}

export async function exitFullscreen(): Promise<void> {
  try {
    if (document.exitFullscreen) await document.exitFullscreen()
    else await doc.webkitExitFullscreen?.()
  } catch {
    // already out of full screen
  }
}

export function toggleFullscreen(): void {
  if (readIsFullscreen()) void exitFullscreen()
  else void enterFullscreen()
}
