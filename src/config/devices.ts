/** Device classes and breakpoints (plan §4.5). Widths are CSS pixels. */
export type DeviceClass = 'desktop' | 'laptop' | 'tablet' | 'handheld'

/** A touch device whose shorter screen side is below this counts as a handheld (phone). */
export const HANDHELD_MAX_SHORT_SIDE = 600
export const LAPTOP_MIN_WIDTH = 1024
export const DESKTOP_MIN_WIDTH = 1280
