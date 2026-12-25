import type { Vec3 } from '../types'
import { DOOR, ROOM } from './anchors'

/**
 * Where the office's furniture and fittings stand, in metres (same axes as anchors.ts).
 * The merged scenery (scenery.ts) and the animated parts both read these, so they line up.
 */

/** Window openings in the north wall: centre x, width, sill and head heights. */
export const WINDOWS = { xs: [-1.6, 1.4, 4.2], width: 2.3, sill: 0.9, head: 2.6 } as const

/** The four ceiling lights (the one over the lounge hangs under the ceiling fan). */
export const CEILING_LIGHTS: Vec3[] = [
  [3.5, 2.9, -2.5],
  [0.5, 2.9, 0],
  [-3.5, 2.9, 0],
  [3.5, 2.9, 3.2],
]
export const FAN: Vec3 = [0.5, ROOM.height, 0]

// ---- Desk (hero) ---------------------------------------------------------------------
export const DESK = { x: 4.2, z: -2.9, width: 0.8, length: 1.7, top: 0.77 } as const
export const CHAIR: Vec3 = [4.95, 0, -2.9]

/** The two monitors face the chair (+x), angled in a little. */
export const MONITORS: { position: Vec3; rotationY: number; kind: 'code' | 'preview' }[] = [
  { position: [3.97, 1.12, -3.33], rotationY: -0.28, kind: 'preview' },
  { position: [3.97, 1.12, -2.47], rotationY: 0.28, kind: 'code' },
]
export const SCREEN_SIZE: [number, number] = [0.6, 0.34]

export const LAMP: Vec3 = [4.36, DESK.top + 0.005, -2.22]

/** On the east wall behind the desk, beside the sign: analog clock over the digital one. */
const CLOCK_WALL_X = ROOM.maxX - 0.03
export const ANALOG_CLOCK: Vec3 = [CLOCK_WALL_X, 2.15, -1.2]
export const DIGITAL_CLOCK: Vec3 = [CLOCK_WALL_X, 1.62, -1.2]
export const DIGITAL_CLOCK_SIZE: [number, number] = [0.7, 0.2]

/** The wooden panel behind the hero sign (the sign itself is section content). */
export const SIGN_PANEL = { position: [ROOM.maxX - 0.015, 2.2, -2.92] as Vec3, size: [2.5, 1.15] }

// ---- Plants -------------------------------------------------------------------------
export type PlantKind = 'tall' | 'bushy' | 'small'
export interface PlantSpot {
  position: Vec3
  kind: PlantKind
  pot: string
  seed: number
}

export const POT_HEIGHT: Record<PlantKind, number> = { tall: 0.42, bushy: 0.34, small: 0.1 }
export const POT_RADIUS: Record<PlantKind, number> = { tall: 0.19, bushy: 0.17, small: 0.055 }

export const PLANTS: PlantSpot[] = [
  // Right of the sofa, clear of the hologram icons in the projects view.
  { position: [2.2, 0, -2.3], kind: 'bushy', pot: '#e8e2d6', seed: 1 },
  { position: [-5.45, 0, -3.55], kind: 'tall', pot: '#b5653e', seed: 2 },
  { position: [2.7, 0, 4.55], kind: 'tall', pot: '#3b3f47', seed: 3 },
  { position: [4.75, 0.6, -4.72], kind: 'small', pot: '#e8e2d6', seed: 4 },
  { position: [-2.4, 0.72, -4.68], kind: 'small', pot: '#b5653e', seed: 5 },
  // In the corridor, beside the door: the first thing the intro sees.
  { position: [DOOR.x + 0.6, 0, ROOM.maxZ + 0.55], kind: 'bushy', pot: '#3b3f47', seed: 6 },
]

// ---- Entrance -----------------------------------------------------------------------
export const COAT_RACK: Vec3 = [5.55, 0, 4.55]
export const LIGHT_SWITCH: Vec3 = [DOOR.x + 0.8, 1.3, ROOM.maxZ - 0.01]
