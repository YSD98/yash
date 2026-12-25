import type { Theme } from '../../../shell/theme'

/** Greybox surface colours. Phase 5's real office tints its materials from these roles. */
export interface OfficePalette {
  floor: string
  wall: string
  ceiling: string
  /** The wall-of-fame feature panel. */
  feature: string
  window: string
  wood: string
  fabric: string
  metal: string
  frame: string
  paper: string
  holo: string
  screen: string
}

interface LightPreset {
  color: string
  intensity: number
}

/**
 * Everything about the office that changes between day and night (plan §4.6 and §6.5).
 * Day: daylight through the windows, ceiling lights and desk lamp off, screens subtle.
 * Night: moonlight, warm ceiling lights and desk lamp on, screens and hologram glowing.
 * Values only: the theme blend animates between them (src/three/theme/blendEngine.ts).
 */
export interface OfficeTheme {
  palette: OfficePalette
  /** Sky and floor bounce. */
  hemisphere: { sky: string; ground: string; intensity: number }
  /** The sun by day, the moon by night, from the windows' side. */
  key: LightPreset
  /** The four ceiling lights. */
  ceiling: LightPreset
  /** The light over the entrance. */
  porch: LightPreset
  /** The desk lamp's light, and how brightly its bulb glows. */
  lamp: LightPreset & { glow: number }
  /** How strongly emissive surfaces glow. */
  glow: { window: number; screen: number; holo: number; sign: number }
}

export const officeThemes: Record<Theme, OfficeTheme> = {
  dark: {
    palette: {
      floor: '#2a2d35',
      wall: '#3a3f4b',
      ceiling: '#2c3038',
      feature: '#2b2f3a',
      window: '#1d3a6e',
      wood: '#6b4f3a',
      fabric: '#4b5563',
      metal: '#9ca3af',
      frame: '#d4a65a',
      paper: '#efe9dc',
      holo: '#7dd3fc',
      screen: '#38bdf8',
    },
    hemisphere: { sky: '#9fb3d9', ground: '#1a1c22', intensity: 0.6 },
    key: { color: '#9db4ff', intensity: 0.45 },
    ceiling: { color: '#ffd2a1', intensity: 7 },
    porch: { color: '#ffe2c4', intensity: 6 },
    lamp: { color: '#ffcf8f', intensity: 3.5, glow: 2.2 },
    glow: { window: 0.6, screen: 1.1, holo: 1.4, sign: 1.0 },
  },
  light: {
    palette: {
      floor: '#cdbfa8',
      wall: '#ece6da',
      ceiling: '#f6f2ea',
      feature: '#d9cfbd',
      window: '#bfe3ff',
      wood: '#a07850',
      fabric: '#8391a2',
      metal: '#6b7280',
      frame: '#b8893c',
      paper: '#fbf8f2',
      holo: '#38bdf8',
      screen: '#0ea5e9',
    },
    hemisphere: { sky: '#fff6e5', ground: '#bca88a', intensity: 1.9 },
    key: { color: '#fff1d6', intensity: 1.8 },
    ceiling: { color: '#ffd2a1', intensity: 0 },
    porch: { color: '#ffe2c4', intensity: 2 },
    lamp: { color: '#ffcf8f', intensity: 0, glow: 0 },
    glow: { window: 0.8, screen: 0.5, holo: 0.8, sign: 0.6 },
  },
}
