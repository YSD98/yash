import type { HudMetrics } from '../ui3d'

/** HUD placement shared between pieces (CSS pixels, origin at the screen centre). */

/** The About choice list at the bottom of the screen. */
export function choiceListGeometry(
  metrics: HudMetrics,
  count: number,
  screen: { width: number; height: number },
) {
  const barHeight = Math.round(metrics.text * 2)
  const gap = Math.round(metrics.text * 0.35)
  const width = Math.min(560, screen.width * (screen.width < 700 ? 0.7 : 0.55))
  const bottom = -screen.height / 2 + metrics.margin
  const height = count * barHeight + (count - 1) * gap
  return { barHeight, gap, width, bottom, top: bottom + height }
}

/** Arrow buttons at the left and right edges while something is focused. */
export const EDGE_BUTTON_RADIUS = 22

/** Round buttons in the top-right corner: full screen (slot 0, handhelds) and the theme toggle. */
export const CORNER_BUTTON = { radius: 22, margin: 18, gap: 10 } as const

/** Centre of corner button `slot`, counting leftwards from the screen's top-right corner. */
export function cornerButtonPosition(
  screen: { width: number; height: number },
  slot: number,
): [number, number, number] {
  const { radius, margin, gap } = CORNER_BUTTON
  return [
    screen.width / 2 - margin - radius - slot * (radius * 2 + gap),
    screen.height / 2 - margin - radius,
    0,
  ]
}
