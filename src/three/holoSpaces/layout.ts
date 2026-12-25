import type { HoloCategory } from '../../config/sections'
import type { Vec3 } from '../worlds/types'

/** Framed areas get this much breathing room: more vertically, for the HUD at the top and bottom. */
export const FIT_PAD_X = 1.2
export const FIT_PAD_Y = 1.3

/** Below this aspect ratio (portrait tablets) the AR/VR panels stack instead of sitting side by side. */
export const STACK_BELOW_ASPECT = 1.25

/** The area a project space's camera must show (relative to the space's origin, metres). */
export interface FitBox {
  center: Vec3
  width: number
  height: number
}

export interface ArVrLayout {
  video: { position: Vec3; rotation: Vec3; width: number; height: number }
  /** The info card hangs from its top edge when stacked, so it never grows up into the video. */
  info: {
    position: Vec3
    rotation: Vec3
    width: number
    maxHeight: number
    anchorY: 'top' | 'middle'
  }
  box: FitBox
}

/** AR/VR: a video panel and an info panel, side by side on wide screens, stacked on tall ones. */
export function arvrLayout(aspect: number): ArVrLayout {
  if (aspect < STACK_BELOW_ASPECT) {
    return {
      video: { position: [0, 2.3, 0], rotation: [0, 0, 0], width: 1.6, height: 0.9 },
      info: {
        position: [0, 1.76, 0],
        rotation: [0, 0, 0],
        width: 1.6,
        maxHeight: 1.3,
        anchorY: 'top',
      },
      box: { center: [0, 1.7, 0], width: 1.8, height: 2.45 },
    }
  }
  return {
    video: { position: [-0.92, 1.6, 0.05], rotation: [0, 0.22, 0], width: 1.6, height: 0.9 },
    info: {
      position: [0.9, 1.6, 0.05],
      rotation: [0, -0.22, 0],
      width: 1.45,
      maxHeight: 1.6,
      anchorY: 'middle',
    },
    // Width decides the framing except on very wide screens (phones), where the extra height
    // lets the info card stay tall instead of shrinking its text.
    box: { center: [0, 1.6, 0], width: 3.6, height: 1.65 },
  }
}

/** Games: a curved screen with an info strip under it. */
export const gamesLayout = {
  screen: { position: [0, 1.85, -0.2] as Vec3, radius: 3.2, arc: 1.05, height: 1.45 },
  strip: { position: [0, 1.0, 0.1] as Vec3, width: 3.0, maxHeight: 0.85 },
  box: { center: [0, 1.5, 0], width: 3.5, height: 2.15 } satisfies FitBox,
}

/** Web: a projector screen with the title and slide caption under it. */
export const webLayout = {
  screen: { position: [0, 1.95, -0.2] as Vec3, width: 2.9, height: 1.63 },
  projector: [0, 3.4, 2.4] as Vec3,
  caption: { position: [0, 1.02, -0.1] as Vec3, width: 2.9, maxHeight: 0.85 },
  box: { center: [0, 1.62, 0], width: 3.2, height: 2.3 } satisfies FitBox,
}

/**
 * How many screen pixels one metre covers at the content plane once the camera has framed
 * this box (see CameraRig's fitDistance). Independent of the field of view.
 */
export function pixelsPerMetre(box: FitBox, width: number, height: number): number {
  const aspect = width / Math.max(1, height)
  const visibleHeight = Math.max(box.height * FIT_PAD_Y, (box.width * FIT_PAD_X) / aspect)
  return height / visibleHeight
}

/** The area each space's camera frames, for the current screen shape. */
export function holoFitBox(category: HoloCategory, aspect: number): FitBox {
  if (category === 'arvr') return arvrLayout(aspect).box
  if (category === 'games') return gamesLayout.box
  return webLayout.box
}
