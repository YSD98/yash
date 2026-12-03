import type { Theme } from '../../../shell/theme'

/** Greybox colours for the office, per theme. Phase 4 replaces them with full theme presets. */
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

export const officePalette: Record<Theme, OfficePalette> = {
  dark: {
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
  light: {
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
}

/** A distinct colour per item, so greybox screens show which item is on. */
export const ITEM_COLORS = ['#ff9a8b', '#8b5cf6', '#3b82f6', '#ec4899', '#22c55e', '#f59e0b']
