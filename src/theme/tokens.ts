import type { Theme } from '../shell/theme'

/**
 * Colours for the 3D scene and HUD, per theme. They match the CSS variables in
 * src/loader/loader.css; phase 4 extends this into the full theme system.
 */
export interface ThemeTokens {
  bg: string
  fg: string
  muted: string
  accent: string
  panel: string
}

export const tokens: Record<Theme, ThemeTokens> = {
  dark: { bg: '#0f1115', fg: '#e6e8ee', muted: '#8a90a0', accent: '#ff9a8b', panel: '#1b1f27' },
  light: { bg: '#f4f1ea', fg: '#1d2330', muted: '#5f6675', accent: '#c8544c', panel: '#ffffff' },
}
