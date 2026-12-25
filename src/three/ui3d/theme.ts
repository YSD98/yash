import type { DeviceClass } from '../../config/devices'
import { useAppStore } from '../../state/store'
import { tokens, type ThemeTokens } from '../../theme/tokens'

/** The current theme's colours, for 3D UI. */
export function useTokens(): ThemeTokens {
  return tokens[useAppStore((state) => state.theme)]
}

/**
 * HUD sizes in CSS pixels per device class. Body text never goes below 14 px on a phone
 * (plan §6.4); the HUD camera maps one unit to one CSS pixel.
 */
export interface HudMetrics {
  /** Body text. */
  text: number
  /** Small print: counters, captions, hints. */
  small: number
  /** Titles. */
  title: number
  /** Standard button height. */
  button: number
  /** Gap between the HUD and the screen edge. */
  margin: number
}

const HUD_METRICS: Record<DeviceClass, HudMetrics> = {
  handheld: { text: 14, small: 12, title: 18, button: 32, margin: 12 },
  tablet: { text: 15, small: 13, title: 20, button: 36, margin: 18 },
  laptop: { text: 16, small: 13, title: 22, button: 38, margin: 22 },
  desktop: { text: 16, small: 13, title: 24, button: 40, margin: 26 },
}

export function useHudMetrics(): HudMetrics {
  return HUD_METRICS[useAppStore((state) => state.device.deviceClass)]
}

/**
 * Text in the room is sized so phones (the smallest screens) still read it; bigger screens
 * see the same panels larger, so they scale the text down a little to keep it balanced.
 */
const WORLD_TEXT_SCALE: Record<DeviceClass, number> = {
  handheld: 1,
  tablet: 0.9,
  laptop: 0.8,
  desktop: 0.78,
}

export function useWorldTextScale(): number {
  return WORLD_TEXT_SCALE[useAppStore((state) => state.device.deviceClass)]
}
