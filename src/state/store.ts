import { create } from 'zustand'
import { loaderBus } from '../loader/bus'
import { deviceSignal, type DeviceState } from '../shell/device'
import { fullscreenSignal } from '../shell/fullscreen'
import { qualitySignal, type Quality } from '../shell/quality'
import { themeSignal, type Theme } from '../shell/theme'

/**
 * App-wide state for React components (inside and outside the Canvas).
 * Shell values (theme, device, full screen, quality) are owned by the vanilla shell modules,
 * which run before React; this store mirrors them. To change one, call the shell function
 * (for example toggleTheme() or toggleFullscreen()), not setState.
 */
export interface AppState {
  theme: Theme
  device: DeviceState
  isFullscreen: boolean
  quality: Quality
  /** The visitor pressed "Enter the office" on the loader. */
  entered: boolean
}

export const useAppStore = create<AppState>()(() => ({
  theme: themeSignal.get(),
  device: deviceSignal.get(),
  isFullscreen: fullscreenSignal.get(),
  quality: qualitySignal.get(),
  entered: loaderBus.entered.get(),
}))

let bound = false

/** Keeps the store in sync with the shell. Called once from main.tsx. */
export function bindShellToStore() {
  if (bound) return
  bound = true
  useAppStore.setState({
    theme: themeSignal.get(),
    device: deviceSignal.get(),
    isFullscreen: fullscreenSignal.get(),
    quality: qualitySignal.get(),
    entered: loaderBus.entered.get(),
  })
  themeSignal.subscribe((theme) => useAppStore.setState({ theme }))
  deviceSignal.subscribe((device) => useAppStore.setState({ device }))
  fullscreenSignal.subscribe((isFullscreen) => useAppStore.setState({ isFullscreen }))
  qualitySignal.subscribe((quality) => useAppStore.setState({ quality }))
  loaderBus.entered.subscribe((entered) => useAppStore.setState({ entered }))
}
