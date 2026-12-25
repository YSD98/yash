import type { Theme } from '../../../shell/theme'

/** Surface colours of the office. Materials take their colour from these roles. */
export interface OfficePalette {
  floor: string
  wall: string
  ceiling: string
  /** Skirting boards, window frames and door frames. */
  trim: string
  /** The wall-of-fame feature panel. */
  feature: string
  wood: string
  /** Darker wood: shelves, frames, the coat rack. */
  woodDark: string
  /** The panel behind the hero sign: dark by night, pale by day, so the sign text reads. */
  signPanel: string
  fabric: string
  /** Cushions and the armchair. */
  fabricAlt: string
  rug: string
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

/** The view through the windows: day skyline or night city (plan §6.5). */
export interface CityPreset {
  sky: string
  /** The haze along the horizon, and how strong it is. */
  haze: string
  hazeOpacity: number
  /** Far and near rows of buildings. */
  far: string
  near: string
  /** Lit office windows across the city. */
  lights: string
  lightsOpacity: number
  stars: number
  clouds: number
}

/**
 * Everything about the office that changes between day and night (plan §4.6 and §6.5).
 * Day: daylight through the windows, ceiling lights and desk lamp off, screens subtle.
 * Night: moonlight, warm ceiling lights and desk lamp on, screens and hologram glowing.
 * Values only: the theme blend animates between them (src/three/theme/blendEngine.ts).
 */
export interface OfficeTheme {
  palette: OfficePalette
  city: CityPreset
  /** Sky and floor bounce. */
  hemisphere: { sky: string; ground: string; intensity: number }
  /** The sun by day, the moon by night, from the windows' side. */
  key: LightPreset
  /** The four ceiling lights. */
  ceiling: LightPreset
  /** The light over the entrance, in the corridor. */
  porch: LightPreset
  /** The desk lamp's light, and how brightly its bulb glows. */
  lamp: LightPreset & { glow: number }
  /** The warm light that spills through the door as it opens (0–1). */
  spill: number
  /** How strongly emissive surfaces glow. */
  glow: {
    screen: number
    holo: number
    sign: number
    /** Ceiling light panels and the corridor light. */
    fixture: number
    /** The pools of light the picture lights throw on the wall of fame (opacity). */
    picture: number
    /** The digital clock's LED digits. */
    led: number
  }
}

export const officeThemes: Record<Theme, OfficeTheme> = {
  dark: {
    palette: {
      floor: '#6b5544',
      wall: '#3a3f4b',
      ceiling: '#2c3038',
      trim: '#2a2e36',
      feature: '#262a33',
      wood: '#7a5a40',
      woodDark: '#3d2c22',
      signPanel: '#3d2c22',
      fabric: '#4b5563',
      fabricAlt: '#6b5b73',
      rug: '#3f4a5c',
      metal: '#9ca3af',
      frame: '#d4a65a',
      paper: '#efe9dc',
      holo: '#7dd3fc',
      screen: '#38bdf8',
    },
    city: {
      sky: '#070d1c',
      haze: '#5a3a5e',
      hazeOpacity: 0.55,
      far: '#121a2c',
      near: '#0a0f1b',
      lights: '#ffd59a',
      lightsOpacity: 1,
      stars: 0.9,
      clouds: 0,
    },
    hemisphere: { sky: '#9fb3d9', ground: '#1a1c22', intensity: 0.6 },
    key: { color: '#9db4ff', intensity: 0.45 },
    ceiling: { color: '#ffd2a1', intensity: 7 },
    porch: { color: '#ffe2c4', intensity: 6 },
    lamp: { color: '#ffcf8f', intensity: 3.5, glow: 2.2 },
    spill: 0.8,
    glow: { screen: 1.1, holo: 1.4, sign: 1.0, fixture: 1.6, picture: 0.5, led: 1.6 },
  },
  light: {
    palette: {
      floor: '#c9a882',
      wall: '#ece6da',
      ceiling: '#f6f2ea',
      trim: '#ffffff',
      feature: '#d9cfbd',
      wood: '#b08560',
      woodDark: '#7a5a42',
      signPanel: '#e6d6bf',
      fabric: '#8391a2',
      fabricAlt: '#b49a8c',
      rug: '#a7b4c2',
      metal: '#6b7280',
      frame: '#b8893c',
      paper: '#fbf8f2',
      holo: '#38bdf8',
      screen: '#0ea5e9',
    },
    city: {
      sky: '#7fb9f0',
      haze: '#f2f7ff',
      hazeOpacity: 0.85,
      far: '#a9bccf',
      near: '#8196ad',
      lights: '#fff4dc',
      lightsOpacity: 0.12,
      stars: 0,
      clouds: 0.9,
    },
    hemisphere: { sky: '#fff6e5', ground: '#bca88a', intensity: 1.9 },
    key: { color: '#fff1d6', intensity: 1.8 },
    ceiling: { color: '#ffd2a1', intensity: 0 },
    porch: { color: '#ffe2c4', intensity: 2 },
    lamp: { color: '#ffcf8f', intensity: 0, glow: 0 },
    spill: 0.3,
    glow: { screen: 0.5, holo: 0.8, sign: 0.6, fixture: 0.15, picture: 0, led: 0.9 },
  },
}
