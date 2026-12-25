import type { Theme } from '../../shell/theme'

/**
 * The project spaces' own day and night looks (plan §4.6): brighter and airy by day, deep
 * and neon by night. Values only, so the theme blend can animate them.
 */
export interface HoloTheme {
  /** The inside of the enclosing sphere. */
  sky: string
  /** Floor grid lines. */
  grid: string
  ambient: number
  /** The light in front of the content. */
  key: number
}

export const holoThemes: Record<Theme, HoloTheme> = {
  dark: { sky: '#0a0f1f', grid: '#2b4a6b', ambient: 0.6, key: 25 },
  light: { sky: '#dbe7f5', grid: '#94a3b8', ambient: 1.2, key: 35 },
}
