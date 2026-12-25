import type { HoloCategory } from '../../../config/sections'
import type { CameraPose, FrameSlot, Vec3, WorldDefinition } from '../types'

/**
 * Layout of "The Office" (plan §6.1 floor plan), in metres. y is up; the window wall is at
 * z = -5 (north) and the entrance door is in the south wall (z = 5). The office built in
 * code (phase 5) is placed around these anchors; furniture placements are in props.ts.
 * A modelled office could later export them as named empties instead.
 *
 *   north (windows)  ·  decor corner (NW)  ·  desk (NE, signage and clocks on the east wall)
 *   wall of fame (west wall)  ·  lounge (centre)  ·  entrance + door (SE)  ·  corridor (south)
 */
export const ROOM = { minX: -6, maxX: 6, minZ: -5, maxZ: 5, height: 3.2 } as const
export const DOOR = { x: 4, width: 1.1, height: 2.2 } as const
export const CORRIDOR = { minX: 3.2, maxX: 4.8, endZ: 9.4 } as const

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]

/** The point `distance` from `from`, going towards `to`. */
function towards(from: Vec3, to: Vec3, distance: number): Vec3 {
  const d: Vec3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]]
  const length = Math.hypot(...d) || 1
  return add(from, [
    (d[0] / length) * distance,
    (d[1] / length) * distance,
    (d[2] / length) * distance,
  ])
}

// ---- Section cameras -------------------------------------------------------------------
const heroCamera: CameraPose = { position: [1.3, 1.8, -0.1], target: [4.6, 1.25, -2.9] }
const projectsCamera: CameraPose = { position: [2.0, 1.85, 2.6], target: [0.5, 1.05, -0.4] }
const experienceCamera: CameraPose = { position: [-1.5, 1.65, 0], target: [-6, 1.65, 0] }
/** Seated in the visitor's armchair, facing the avatar on the sofa. */
const aboutCamera: CameraPose = { position: [0.5, 1.2, 1.75], target: [0.5, 1.0, -1.45] }
const contactCamera: CameraPose = { position: [4.1, 1.65, 4.3], target: [3.2, 1.3, 1.6] }

// ---- Lounge ----------------------------------------------------------------------------
export const SOFA: Vec3 = [0.5, 0, -1.5]
export const COFFEE_TABLE: Vec3 = [0.5, 0, 0]
export const ARMCHAIR: Vec3 = [0.5, 0, 1.75]

/** Category icons float over the table, spread along the projects camera's right-hand side. */
function hubIcons(): Record<HoloCategory, Vec3> {
  const centre: Vec3 = [COFFEE_TABLE[0], 1.25, COFFEE_TABLE[2]]
  const fx = projectsCamera.target[0] - projectsCamera.position[0]
  const fz = projectsCamera.target[2] - projectsCamera.position[2]
  const length = Math.hypot(fx, fz)
  const right: Vec3 = [-fz / length, 0, fx / length]
  const at = (offset: number): Vec3 => add(centre, [right[0] * offset, 0, right[2] * offset])
  return { arvr: at(-0.45), games: at(0), web: at(0.45) }
}

// ---- Wall of fame (west wall) ----------------------------------------------------------
export const FAME_WALL_X = ROOM.minX + 0.07

/** Large experience frames in one row, left to right as seen from the camera (+z to -z). */
function experienceFrames(count: number): FrameSlot[] {
  const span = 5.6
  return Array.from({ length: count }, (_, i) => ({
    position: [FAME_WALL_X, 1.6, span / 2 - ((i + 0.5) * span) / count] as Vec3,
    size: [0.95, 1.2] as [number, number],
    normal: [1, 0, 0] as Vec3,
  }))
}

/** Smaller frames above and below the big ones: [y, z, width, height]. */
const SUPPORTING: [number, number, number, number][] = [
  [2.62, 3.2, 0.42, 0.34],
  [2.6, 2.3, 0.36, 0.44],
  [2.64, 1.2, 0.5, 0.36],
  [2.6, 0.1, 0.34, 0.42],
  [2.62, -1.0, 0.46, 0.34],
  [2.6, -2.1, 0.38, 0.44],
  [2.64, -3.15, 0.44, 0.36],
  [0.62, 2.85, 0.4, 0.4],
  [0.6, 1.55, 0.5, 0.34],
  [0.62, 0.15, 0.36, 0.42],
  [0.6, -1.25, 0.48, 0.34],
  [0.62, -2.6, 0.4, 0.42],
]
const supportingFrames: FrameSlot[] = SUPPORTING.map(([y, z, w, h]) => ({
  position: [FAME_WALL_X, y, z],
  size: [w, h],
  normal: [1, 0, 0],
}))

// ---- Contact ---------------------------------------------------------------------------
const contactAvatar: Vec3 = [3.4, 0, 2.25]
const tabletPosition: Vec3 = towards(
  [contactAvatar[0], 1.15, contactAvatar[2]],
  [contactCamera.position[0], 1.15, contactCamera.position[2]],
  0.42,
)
const facing = (from: Vec3, to: Vec3) => Math.atan2(to[0] - from[0], to[2] - from[2])

// ---- Hologram spaces: far below the office, out of sight ----------------------------------
function holoSpace(origin: Vec3) {
  return {
    origin,
    camera: { position: add(origin, [0, 1.6, 4.2]), target: add(origin, [0, 1.55, 0]) },
  }
}

export const officeLayout: Omit<WorldDefinition, 'Component'> = {
  id: 'office',
  intro: {
    start: { position: [DOOR.x, 1.65, 8.6], target: [DOOR.x, 1.55, 0] },
    through: [
      [DOOR.x, 1.65, 6.4],
      [DOOR.x, 1.65, 4.3],
      [3.2, 1.8, 2.4],
    ],
  },
  anchors: {
    hero: {
      camera: heroCamera,
      avatar: { position: [4.95, 0, -2.9], rotationY: -Math.PI / 2, seated: true },
      // The "YASH" sign on the east wall behind the desk, facing into the room.
      content: { position: [ROOM.maxX - 0.05, 2.25, -2.92], rotation: [0, -Math.PI / 2, 0] },
    },
    projects: {
      camera: projectsCamera,
      avatar: { position: [SOFA[0], 0, SOFA[2] + 0.05], rotationY: 0, seated: true },
      content: { position: [COFFEE_TABLE[0], 1.25, COFFEE_TABLE[2]], rotation: [0, 0, 0] },
    },
    experience: {
      camera: experienceCamera,
      avatar: { position: [-4.9, 0, 2.5], rotationY: Math.PI / 2 + 0.5, seated: false },
      content: { position: [FAME_WALL_X, 1.6, 0], rotation: [0, Math.PI / 2, 0] },
      // The experience frames, their nameplates and the frames around them.
      fit: { width: 6.6, height: 2.7 },
    },
    about: {
      camera: aboutCamera,
      avatar: { position: [SOFA[0], 0, SOFA[2] + 0.05], rotationY: 0, seated: true },
      // Beside the seated avatar's head, on the camera's right.
      content: { position: [SOFA[0] + 0.32, 1.42, SOFA[2] + 0.1], rotation: [0, 0, 0] },
    },
    contact: {
      camera: contactCamera,
      avatar: {
        position: contactAvatar,
        rotationY: facing(contactAvatar, contactCamera.position),
        seated: false,
      },
      content: {
        position: tabletPosition,
        rotation: [0, facing(contactAvatar, contactCamera.position), 0],
      },
    },
  },
  hubIcons: hubIcons(),
  holoSpaces: {
    arvr: holoSpace([-40, -60, 0]),
    games: holoSpace([0, -60, 0]),
    web: holoSpace([40, -60, 0]),
  },
  experienceFrames,
  supportingFrames,
  tablet: {
    position: tabletPosition,
    focus: {
      position: towards(tabletPosition, contactCamera.position, 0.36),
      target: tabletPosition,
    },
  },
  // Between the sofa and the coffee table there is a 0.7 m gap (z ≈ -0.75); the routes
  // use it, and pass west of the sofa to reach the wall of fame.
  avatarPaths: {
    'hero>projects': [
      [4.95, 0, -2.9],
      [4.95, 0, -1.7],
      [2.2, 0, -0.8],
      [1.2, 0, -0.75],
      [0.5, 0, -0.85],
      [SOFA[0], 0, SOFA[2] + 0.05],
    ],
    'projects>experience': [
      [SOFA[0], 0, SOFA[2] + 0.05],
      [0.5, 0, -0.8],
      [-0.6, 0, -0.7],
      [-1.6, 0, 0.6],
      [-4.0, 0, 2.3],
      [-4.9, 0, 2.5],
    ],
    'experience>about': [
      [-4.9, 0, 2.5],
      [-4.0, 0, 2.3],
      [-1.6, 0, 0.6],
      [-0.6, 0, -0.7],
      [0.5, 0, -0.8],
      [SOFA[0], 0, SOFA[2] + 0.05],
    ],
    'about>contact': [
      [SOFA[0], 0, SOFA[2] + 0.05],
      [0.5, 0, -0.8],
      [1.6, 0, -0.75],
      [2.2, 0, 0.6],
      [2.9, 0, 1.8],
      contactAvatar,
    ],
    'contact>hero': [contactAvatar, [3.4, 0, 0.5], [4.95, 0, -1.7], [4.95, 0, -2.9]],
  },
}
