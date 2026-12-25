import type { BufferGeometry } from 'three'
import { experience } from '../../../content/experience'
import { ARMCHAIR, COFFEE_TABLE, CORRIDOR, DOOR, ROOM, SOFA, officeLayout } from './anchors'
import { Builder, type RoleUV } from './kit/builder'
import { random } from './kit/textures'
import {
  ANALOG_CLOCK,
  CEILING_LIGHTS,
  CHAIR,
  COAT_RACK,
  DESK,
  DIGITAL_CLOCK,
  DIGITAL_CLOCK_SIZE,
  MONITORS,
  PLANTS,
  POT_HEIGHT,
  POT_RADIUS,
  SCREEN_SIZE,
  SIGN_PANEL,
  WINDOWS,
} from './props'

/**
 * The office's static scenery, built in code from simple shapes (phase 5). Everything here
 * is merged into one mesh per material role (see StaticOffice.tsx), so the room, corridor
 * and all the furniture cost about twenty draw calls. Animated and clickable things live in
 * their own components. Replace this file (or the whole world) with modelled assets later:
 * only the anchors in anchors.ts and the placements in props.ts are shared.
 */

export type Role =
  | 'floor'
  | 'wall'
  | 'ceiling'
  | 'trim'
  | 'feature'
  | 'wood'
  | 'woodDark'
  | 'sign'
  | 'fabric'
  | 'fabricAlt'
  | 'rug'
  | 'metal'
  | 'dark'
  | 'paper'
  /** Fixed colours per part (books, pots, small decor): vertex colours. */
  | 'tinted'
  | 'glass'
  /** Ceiling light panels and bulbs: glow at night. */
  | 'fixture'
  /** Soft contact shadows on the floor. */
  | 'shadow'
  /** Soft shading where walls meet the floor and ceiling. */
  | 'edge'
  /** Pools of light from the picture lights on the wall of fame. */
  | 'wash'
  /** The glow behind the hero sign. */
  | 'halo'

const ROLE_UV: Partial<Record<Role, RoleUV>> = {
  floor: { tile: 2.4 },
  wall: { tile: 2 },
  ceiling: { tile: 2 },
  feature: { tile: 0.5 },
  wood: { tile: 1 },
  woodDark: { tile: 1 },
  sign: { tile: 1.5 },
  fabric: { tile: 0.4 },
  fabricAlt: { tile: 0.4 },
}

type B = Builder<Role>

const H = ROOM.height
const HALF_PI = Math.PI / 2

const BOOK_COLORS = [
  '#2f4858',
  '#8c3b3b',
  '#d9a441',
  '#33415c',
  '#e7e1d4',
  '#3d5a4c',
  '#6b4f7a',
  '#c8544c',
  '#1f2933',
  '#a3826c',
]
/** Mats in the smaller wall-of-fame frames: dark enough for the white captions. */
const MAT_COLORS = ['#2f4858', '#5b3a4a', '#33415c', '#6b3e2e', '#3d5a4c', '#4a4458']

export function buildScenery(): Map<Role, BufferGeometry> {
  const b = new Builder<Role>()
  shell(b)
  windows(b)
  corridor(b)
  ceilingLights(b)
  desk(b)
  chair(b)
  monitors(b)
  eastWall(b)
  credenza(b)
  lounge(b)
  wallOfFame(b)
  entrance(b)
  decorCorner(b)
  pots(b)
  return b.build(ROLE_UV)
}

/** A strip of soft shading along a floor (or ceiling) edge, darkest at the wall. */
function edgeStrip(
  b: B,
  length: number,
  x: number,
  y: number,
  z: number,
  facing: number,
  up = false,
) {
  b.plane('edge', length, 0.45, {
    position: [x, y, z],
    rotation: up ? [HALF_PI, 0, facing] : [-HALF_PI, 0, facing],
  })
}

/** Floor, ceiling and walls, with the door opening and the window openings. */
function shell(b: B) {
  const { minX, maxX, minZ, maxZ } = ROOM
  const W = maxX - minX
  const D = maxZ - minZ
  const T = 0.1
  b.box('floor', [W, T, D], { position: [0, -T / 2, 0] })
  b.box('ceiling', [W, T, D], { position: [0, H + T / 2, 0] })
  b.box('wall', [T, H, D], { position: [minX - T / 2, H / 2, 0] })
  b.box('wall', [T, H, D], { position: [maxX + T / 2, H / 2, 0] })

  // South wall, around the door.
  const gapL = DOOR.x - DOOR.width / 2
  const gapR = DOOR.x + DOOR.width / 2
  const zs = maxZ + T / 2
  b.box('wall', [gapL - minX, H, T], { position: [(minX + gapL) / 2, H / 2, zs] })
  b.box('wall', [maxX - gapR, H, T], { position: [(gapR + maxX) / 2, H / 2, zs] })
  b.box('wall', [DOOR.width, H - DOOR.height, T], {
    position: [DOOR.x, (H + DOOR.height) / 2, zs],
  })

  // North wall, around the windows.
  const { xs, width, sill, head } = WINDOWS
  const zn = minZ - T / 2
  b.box('wall', [W, sill, T], { position: [0, sill / 2, zn] })
  b.box('wall', [W, H - head, T], { position: [0, (H + head) / 2, zn] })
  let x = minX
  for (const cx of xs) {
    const left = cx - width / 2
    b.box('wall', [left - x, head - sill, T], { position: [(x + left) / 2, (sill + head) / 2, zn] })
    x = cx + width / 2
  }
  b.box('wall', [maxX - x, head - sill, T], { position: [(x + maxX) / 2, (sill + head) / 2, zn] })

  // Skirting boards.
  const s = 0.09
  b.box('trim', [W, s, 0.02], { position: [0, s / 2, minZ + 0.01] })
  b.box('trim', [0.02, s, D], { position: [minX + 0.01, s / 2, 0] })
  b.box('trim', [0.02, s, D], { position: [maxX - 0.01, s / 2, 0] })
  b.box('trim', [gapL - minX, s, 0.02], { position: [(minX + gapL) / 2, s / 2, maxZ - 0.01] })
  b.box('trim', [maxX - gapR, s, 0.02], { position: [(gapR + maxX) / 2, s / 2, maxZ - 0.01] })

  // Soft shading along the floor and ceiling edges.
  const f = 0.003
  const e = 0.225
  edgeStrip(b, W, 0, f, minZ + e, Math.PI)
  edgeStrip(b, W, 0, f, maxZ - e, 0)
  edgeStrip(b, D, minX + e, f, 0, -HALF_PI)
  edgeStrip(b, D, maxX - e, f, 0, HALF_PI)
  edgeStrip(b, W, 0, H - f, minZ + e, 0, true)
  edgeStrip(b, W, 0, H - f, maxZ - e, Math.PI, true)
  edgeStrip(b, D, minX + e, H - f, 0, -HALF_PI, true)
  edgeStrip(b, D, maxX - e, H - f, 0, HALF_PI, true)
}

/** Window frames, mullions, sills and glass. The city view is CityView.tsx. */
function windows(b: B) {
  const { xs, width, sill, head } = WINDOWS
  const z = ROOM.minZ - 0.05
  const h = head - sill
  const mid = (sill + head) / 2
  for (const cx of xs) {
    for (const side of [-1, 1]) {
      b.box('trim', [0.06, h, 0.12], { position: [cx + side * (width / 2 - 0.03), mid, z] })
      b.box('trim', [0.035, h, 0.06], { position: [cx + side * (width / 6), mid, z] })
    }
    b.box('trim', [width, 0.06, 0.12], { position: [cx, head - 0.03, z] })
    b.box('trim', [width, 0.06, 0.12], { position: [cx, sill + 0.03, z] })
    b.box('trim', [width + 0.14, 0.035, 0.2], { position: [cx, sill - 0.0175, ROOM.minZ + 0.07] })
    b.plane('glass', width - 0.1, h - 0.1, { position: [cx, mid, z] })
  }
}

/** The short corridor outside the door, where the intro starts. */
function corridor(b: B) {
  const { minX, maxX, endZ } = CORRIDOR
  const start = ROOM.maxZ + 0.1
  const length = endZ - start
  const mid = (start + endZ) / 2
  const width = maxX - minX
  const ch = 2.8
  b.box('floor', [width, 0.1, length], { position: [DOOR.x, -0.05, mid] })
  b.box('ceiling', [width, 0.1, length], { position: [DOOR.x, ch + 0.05, mid] })
  b.box('wall', [0.1, ch, length], { position: [minX - 0.05, ch / 2, mid] })
  b.box('wall', [0.1, ch, length], { position: [maxX + 0.05, ch / 2, mid] })
  b.box('wall', [width, ch, 0.1], { position: [DOOR.x, ch / 2, endZ + 0.05] })
  // Wood wainscot with a rail, skirting, and shading along the floor.
  for (const [x, side] of [
    [minX, 1],
    [maxX, -1],
  ] as const) {
    b.box('woodDark', [0.02, 0.9, length], { position: [x + side * 0.01, 0.45, mid] })
    b.box('trim', [0.04, 0.04, length], { position: [x + side * 0.02, 0.92, mid] })
    edgeStrip(b, length, x + side * 0.225, 0.003, mid, side > 0 ? -HALF_PI : HALF_PI)
  }
  b.box('woodDark', [width, 0.9, 0.02], { position: [DOOR.x, 0.45, endZ - 0.01] })
  // Ceiling light panels.
  for (const z of [6.2, 8.2]) {
    b.box('fixture', [0.45, 0.025, 0.8], { position: [DOOR.x, ch - 0.0125, z] })
  }
  // Door frame, seen from both sides.
  const left = DOOR.x - DOOR.width / 2
  const zf = ROOM.maxZ + 0.05
  b.box('metal', [0.06, DOOR.height, 0.17], { position: [left - 0.03, DOOR.height / 2, zf] })
  b.box('metal', [0.06, DOOR.height, 0.17], {
    position: [left + DOOR.width + 0.03, DOOR.height / 2, zf],
  })
  b.box('metal', [DOOR.width + 0.12, 0.06, 0.17], {
    position: [DOOR.x, DOOR.height + 0.03, zf],
  })
  // Doormat, and a framed print on the corridor wall.
  b.rbox(
    'tinted',
    [0.8, 0.014, 0.5],
    0.006,
    { position: [DOOR.x, 0.007, ROOM.maxZ + 0.45] },
    '#3d3a36',
  )
  b.at({ position: [minX + 0.015, 1.6, 7.4] }, () => {
    b.box('woodDark', [0.03, 0.72, 0.56])
    b.box('tinted', [0.006, 0.62, 0.46], { position: [0.016, 0, 0] }, '#efe9dc')
    b.box('tinted', [0.008, 0.28, 0.3], { position: [0.018, 0.08, 0] }, '#c8544c')
    b.box('tinted', [0.008, 0.12, 0.3], { position: [0.018, -0.15, 0] }, '#33415c')
  })
}

/** Round ceiling panels (the lounge light hangs under the fan, see CeilingFan). */
function ceilingLights(b: B) {
  CEILING_LIGHTS.forEach(([x, , z], i) => {
    if (i === 1) return
    b.cyl('trim', 0.32, 0.32, 0.02, { position: [x, H - 0.01, z] }, 32)
    b.cyl('fixture', 0.29, 0.29, 0.03, { position: [x, H - 0.015, z] }, 32)
  })
}

function desk(b: B) {
  const { x, z, width, length, top } = DESK
  b.rbox('wood', [width, 0.035, length], 0.01, { position: [x, top - 0.0175, z] })
  // Black steel frame at each end.
  for (const zEnd of [z - length / 2 + 0.1, z + length / 2 - 0.1]) {
    for (const dx of [-width / 2 + 0.06, width / 2 - 0.06]) {
      b.box('dark', [0.04, top - 0.05, 0.04], { position: [x + dx, (top - 0.05) / 2, zEnd] })
    }
    b.box('dark', [width - 0.06, 0.03, 0.05], { position: [x, 0.015, zEnd] })
    b.box('dark', [width - 0.06, 0.04, 0.04], { position: [x, top - 0.055, zEnd] })
  }
  // Modesty panel on the visitor's side, and a drawer unit on the chair's side.
  b.box('woodDark', [0.02, 0.32, length - 0.3], { position: [x - width / 2 + 0.07, top - 0.22, z] })
  b.at({ position: [x + 0.05, 0, z - 0.45] }, () => {
    b.box('wood', [0.42, 0.56, 0.44], { position: [0, 0.3, 0] })
    for (const y of [0.27, 0.45]) {
      b.box('dark', [0.004, 0.006, 0.4], { position: [0.212, y, 0] })
    }
    for (const y of [0.18, 0.36, 0.52]) {
      b.box('metal', [0.012, 0.014, 0.12], { position: [0.216, y, 0] })
    }
  })
  // Keyboard, mouse and mat, mug.
  b.rbox('dark', [0.15, 0.018, 0.44], 0.006, { position: [x + 0.25, top + 0.009, z] })
  b.box('tinted', [0.12, 0.004, 0.41], { position: [x + 0.25, top + 0.02, z] }, '#3a3f48')
  b.rbox(
    'tinted',
    [0.22, 0.004, 0.26],
    0.002,
    { position: [x + 0.27, top + 0.002, z + 0.42] },
    '#2b2f37',
  )
  b.rbox('dark', [0.1, 0.03, 0.06], 0.014, { position: [x + 0.27, top + 0.019, z + 0.42] })
  b.at({ position: [x + 0.1, top, z - 0.7] }, () => {
    b.cyl('tinted', 0.04, 0.036, 0.095, { position: [0, 0.0475, 0] }, 20, '#e9e4da')
    b.cyl('tinted', 0.035, 0.035, 0.004, { position: [0, 0.088, 0] }, 20, '#3b2416')
    b.torus(
      'tinted',
      0.024,
      0.007,
      { position: [0, 0.05, 0.045], rotation: [0, HALF_PI, 0] },
      '#e9e4da',
    )
  })
  b.shadow('shadow', x, z, 1.15, 2.05)
}

function chair(b: B) {
  b.at({ position: CHAIR }, () => {
    for (let i = 0; i < 5; i++) {
      b.at({ rotation: [0, (i * Math.PI * 2) / 5, 0] }, () => {
        b.box('dark', [0.3, 0.03, 0.045], { position: [0.15, 0.07, 0] })
        b.sphere('dark', 0.026, { position: [0.29, 0.028, 0] }, undefined, 8)
      })
    }
    b.cyl('dark', 0.05, 0.06, 0.05, { position: [0, 0.1, 0] }, 16)
    b.cyl('metal', 0.022, 0.022, 0.34, { position: [0, 0.27, 0] }, 12)
    b.rbox('fabric', [0.5, 0.08, 0.5], 0.035, { position: [0, 0.47, 0] })
    // The back leans away from the desk (+x).
    b.at({ position: [0.24, 0.5, 0], rotation: [0, 0, -0.12] }, () => {
      b.box('dark', [0.03, 0.22, 0.06], { position: [0, 0.1, 0] })
      b.rbox('fabric', [0.07, 0.58, 0.46], 0.03, { position: [0, 0.43, 0] })
    })
    for (const side of [-1, 1]) {
      b.box('dark', [0.03, 0.2, 0.03], { position: [0.05, 0.6, side * 0.25] })
      b.rbox('dark', [0.26, 0.03, 0.06], 0.012, { position: [0.02, 0.71, side * 0.25] })
    }
  })
  b.shadow('shadow', CHAIR[0], CHAIR[2], 0.75, 0.75)
}

/** Monitor bodies and stands; the live screens are Monitors.tsx. */
function monitors(b: B) {
  const [sw, sh] = SCREEN_SIZE
  for (const { position, rotationY } of MONITORS) {
    b.at({ position, rotation: [0, rotationY, 0] }, () => {
      b.rbox('dark', [0.03, sh + 0.035, sw + 0.035], 0.008)
      b.rbox('dark', [0.05, 0.14, 0.18], 0.01, { position: [-0.03, 0, 0] })
      const deskY = DESK.top - position[1]
      b.box('metal', [0.03, 0.3, 0.05], { position: [-0.065, deskY + 0.15, 0] })
      b.rbox('metal', [0.2, 0.012, 0.22], 0.004, { position: [-0.05, deskY + 0.006, 0] })
    })
  }
}

/** The east wall behind the desk: the sign's backing panel and halo, the clock bodies. */
function eastWall(b: B) {
  const [px, py, pz] = SIGN_PANEL.position
  const [pw, ph] = SIGN_PANEL.size
  b.box('sign', [0.03, ph, pw], { position: [px, py, pz] })
  b.plane('halo', pw - 0.1, ph - 0.05, {
    position: [px - 0.02, py + 0.05, pz],
    rotation: [0, -HALF_PI, 0],
  })

  // Analog clock: case, face and the 60 minute marks (the hands are Clocks.tsx).
  b.at({ position: ANALOG_CLOCK, rotation: [0, -HALF_PI, 0] }, () => {
    b.cyl('dark', 0.3, 0.3, 0.05, { rotation: [HALF_PI, 0, 0] }, 48)
    b.cyl('paper', 0.275, 0.275, 0.004, { position: [0, 0, 0.026], rotation: [HALF_PI, 0, 0] }, 48)
    for (let i = 0; i < 60; i++) {
      const hour = i % 5 === 0
      const length = hour ? 0.045 : 0.018
      const angle = (i / 60) * Math.PI * 2
      b.at({ rotation: [0, 0, -angle] }, () =>
        b.box('dark', [hour ? 0.012 : 0.004, length, 0.003], {
          position: [0, 0.25 - length / 2, 0.029],
        }),
      )
    }
  })
  // Digital clock housing (the readout is Clocks.tsx).
  const [dw, dh] = DIGITAL_CLOCK_SIZE
  b.at({ position: DIGITAL_CLOCK, rotation: [0, -HALF_PI, 0] }, () => {
    b.rbox('dark', [dw + 0.04, dh + 0.04, 0.04], 0.01)
  })
}

/** A low cabinet under the desk-side window. */
function credenza(b: B) {
  const x = 4.2
  const z = ROOM.minZ + 0.28
  b.box('dark', [1.5, 0.04, 0.38], { position: [x, 0.02, z] })
  b.box('wood', [1.6, 0.56, 0.45], { position: [x, 0.32, z] })
  for (const dx of [-0.53, 0, 0.53]) {
    b.box('dark', [0.006, 0.5, 0.004], { position: [x + dx, 0.32, z + 0.226] })
  }
  for (const dx of [-0.6, -0.08, 0.08, 0.6]) {
    b.box('metal', [0.012, 0.1, 0.014], { position: [x + dx, 0.42, z + 0.232] })
  }
  // Books lying flat, and a small framed photo.
  b.box(
    'tinted',
    [0.26, 0.04, 0.2],
    { position: [x - 0.55, 0.62, z], rotation: [0, 0.1, 0] },
    '#33415c',
  )
  b.box(
    'tinted',
    [0.24, 0.035, 0.18],
    { position: [x - 0.55, 0.66, z], rotation: [0, -0.08, 0] },
    '#d9a441',
  )
  b.at({ position: [x - 0.05, 0.6, z - 0.02], rotation: [-0.15, 0.3, 0] }, () => {
    b.box('woodDark', [0.2, 0.25, 0.015], { position: [0, 0.125, 0] })
    b.box('tinted', [0.16, 0.2, 0.004], { position: [0, 0.125, 0.009] }, '#5b7a99')
  })
  b.shadow('shadow', x, z + 0.05, 1.8, 0.7)
}

/** Projects and About: sofa, coffee table, rug, the visitor's armchair, a side table. */
function lounge(b: B) {
  b.plane('rug', 3.4, 2.6, { position: [COFFEE_TABLE[0], 0.006, 0.15], rotation: [-HALF_PI, 0, 0] })

  // Sofa, facing the table (+z). The avatar sits on it.
  b.at({ position: SOFA }, () => {
    for (const sx of [-0.92, 0.92]) {
      for (const sz of [-0.36, 0.36]) {
        b.cyl('woodDark', 0.025, 0.018, 0.1, { position: [sx, 0.05, sz] }, 10)
      }
    }
    b.rbox('fabric', [2.0, 0.22, 0.85], 0.04, { position: [0, 0.2, 0] })
    for (const dx of [-0.42, 0.42]) {
      b.rbox('fabric', [0.82, 0.14, 0.64], 0.05, { position: [dx, 0.37, 0.07] })
      b.rbox('fabric', [0.82, 0.4, 0.15], 0.06, {
        position: [dx, 0.62, -0.19],
        rotation: [-0.14, 0, 0],
      })
    }
    b.rbox('fabric', [2.0, 0.52, 0.2], 0.06, { position: [0, 0.57, -0.33] })
    for (const side of [-1, 1]) {
      b.rbox('fabric', [0.18, 0.58, 0.85], 0.06, { position: [side * 0.91, 0.4, 0] })
    }
    b.rbox('fabricAlt', [0.38, 0.34, 0.12], 0.05, {
      position: [-0.62, 0.6, -0.08],
      rotation: [-0.2, 0.25, 0.08],
    })
    b.rbox('fabricAlt', [0.38, 0.34, 0.12], 0.05, {
      position: [0.64, 0.6, -0.08],
      rotation: [-0.2, -0.3, -0.06],
    })
  })
  b.shadow('shadow', SOFA[0], SOFA[2], 2.4, 1.15)

  // Coffee table; the hologram projector sits in the middle (Lounge.tsx).
  b.at({ position: COFFEE_TABLE }, () => {
    b.rbox('wood', [1.3, 0.05, 0.7], 0.02, { position: [0, 0.425, 0] })
    for (const sx of [-0.56, 0.56]) {
      for (const sz of [-0.27, 0.27]) {
        b.cyl('woodDark', 0.025, 0.018, 0.4, { position: [sx, 0.2, sz] }, 10)
      }
    }
    b.box('woodDark', [1.16, 0.025, 0.58], { position: [0, 0.13, 0] })
    b.box(
      'tinted',
      [0.3, 0.015, 0.22],
      { position: [-0.3, 0.15, 0.05], rotation: [0, 0.2, 0] },
      '#c8544c',
    )
    b.box(
      'tinted',
      [0.28, 0.012, 0.21],
      { position: [-0.28, 0.164, 0.04], rotation: [0, -0.1, 0] },
      '#e7e1d4',
    )
    b.box(
      'tinted',
      [0.22, 0.035, 0.16],
      { position: [0.42, 0.468, 0.12], rotation: [0, 0.15, 0] },
      '#2f4858',
    )
    b.box(
      'tinted',
      [0.2, 0.03, 0.15],
      { position: [0.42, 0.5, 0.12], rotation: [0, -0.05, 0] },
      '#d9a441',
    )
  })
  b.shadow('shadow', COFFEE_TABLE[0], COFFEE_TABLE[2], 1.55, 0.95)

  // The visitor's armchair, facing the sofa (-z). The About camera sits in it.
  b.at({ position: ARMCHAIR }, () => {
    for (const sx of [-0.36, 0.36]) {
      for (const sz of [-0.32, 0.32]) {
        b.cyl('woodDark', 0.025, 0.018, 0.1, { position: [sx, 0.05, sz] }, 10)
      }
    }
    b.rbox('fabricAlt', [0.85, 0.24, 0.8], 0.05, { position: [0, 0.21, 0] })
    b.rbox('fabricAlt', [0.6, 0.14, 0.62], 0.05, { position: [0, 0.39, -0.05] })
    b.rbox('fabricAlt', [0.85, 0.52, 0.18], 0.06, {
      position: [0, 0.6, 0.31],
      rotation: [0.1, 0, 0],
    })
    for (const side of [-1, 1]) {
      b.rbox('fabricAlt', [0.15, 0.52, 0.8], 0.05, { position: [side * 0.43, 0.38, 0] })
    }
  })
  b.shadow('shadow', ARMCHAIR[0], ARMCHAIR[2], 1.05, 1.0)

  // Side table by the sofa, with a vase.
  b.at({ position: [SOFA[0] - 1.42, 0, SOFA[2] - 0.05] }, () => {
    b.cyl('dark', 0.17, 0.18, 0.02, { position: [0, 0.01, 0] }, 24)
    b.cyl('dark', 0.022, 0.022, 0.53, { position: [0, 0.28, 0] }, 10)
    b.cyl('wood', 0.24, 0.24, 0.03, { position: [0, 0.56, 0] }, 32)
    b.cyl('tinted', 0.045, 0.06, 0.2, { position: [0.05, 0.675, 0.02] }, 16, '#3d5a4c')
  })
  b.shadow('shadow', SOFA[0] - 1.42, SOFA[2] - 0.05, 0.6, 0.6)
}

/** Experience: the feature wall, the smaller frames, the picture lights and their pools. */
function wallOfFame(b: B) {
  const x0 = ROOM.minX
  b.box('feature', [0.04, 2.75, 7.4], { position: [x0 + 0.03, 1.55, 0] })
  b.box('woodDark', [0.05, 0.05, 7.5], { position: [x0 + 0.035, 0.155, 0] })
  b.box('woodDark', [0.05, 0.05, 7.5], { position: [x0 + 0.035, 2.945, 0] })

  officeLayout.supportingFrames.forEach(({ position, size: [w, h] }, i) => {
    b.box('woodDark', [0.035, h + 0.06, w + 0.06], { position })
    b.box(
      'tinted',
      [0.01, h, w],
      { position: [position[0] + 0.018, position[1], position[2]] },
      MAT_COLORS[i % MAT_COLORS.length],
    )
  })

  // A ceiling track with a spot over each experience frame (lit at night).
  const trackX = x0 + 0.7
  b.box('dark', [0.04, 0.03, 7.0], { position: [trackX, H - 0.015, 0] })
  for (const slot of officeLayout.experienceFrames(experience.length)) {
    const z = slot.position[2]
    b.at({ position: [trackX, H - 0.03, z] }, () => {
      b.cyl('dark', 0.008, 0.008, 0.08, { position: [0, -0.04, 0] }, 6)
      b.at({ position: [0, -0.1, 0], rotation: [0, 0, -0.5] }, () => {
        b.cyl('dark', 0.045, 0.035, 0.13, {}, 16)
        b.cyl('fixture', 0.032, 0.032, 0.005, { position: [0, -0.066, 0] }, 16)
      })
    })
    b.plane('wash', slot.size[0] + 0.5, 2.4, {
      position: [x0 + 0.055, 1.72, z],
      rotation: [0, HALF_PI, 0],
    })
  }
}

/** By the door: welcome mat and coat rack (the switch and tablet are components). */
function entrance(b: B) {
  b.rbox(
    'tinted',
    [1.0, 0.014, 0.6],
    0.006,
    { position: [DOOR.x, 0.007, ROOM.maxZ - 0.5] },
    '#4a4540',
  )
  b.at({ position: COAT_RACK }, () => {
    b.cyl('woodDark', 0.17, 0.19, 0.03, { position: [0, 0.015, 0] }, 24)
    b.cyl('woodDark', 0.022, 0.026, 1.75, { position: [0, 0.9, 0] }, 12)
    b.sphere('woodDark', 0.035, { position: [0, 1.79, 0] })
    for (let i = 0; i < 4; i++) {
      b.at({ rotation: [0, (i * Math.PI) / 2 + Math.PI / 4, 0] }, () =>
        b.cyl(
          'woodDark',
          0.011,
          0.011,
          0.16,
          { position: [0.06, 1.66, 0], rotation: [0, 0, -0.9] },
          8,
        ),
      )
    }
    b.rbox(
      'tinted',
      [0.1, 0.62, 0.36],
      0.04,
      { position: [0.11, 1.27, 0.05], rotation: [0, 0.4, 0.06] },
      '#2f3a4a',
    )
    b.rbox(
      'tinted',
      [0.08, 0.28, 0.26],
      0.03,
      { position: [-0.1, 1.2, -0.08], rotation: [0, -0.6, -0.05] },
      '#8a5a3c',
    )
  })
  b.shadow('shadow', COAT_RACK[0], COAT_RACK[2], 0.55, 0.55)
}

/** North-west corner: bookshelf full of books, file cabinets with binders. */
function decorCorner(b: B) {
  const bx = -4.6
  const bw = 1.6
  const bh = 2.0
  const bd = 0.38
  const bz = ROOM.minZ + bd / 2 + 0.02
  b.box('wood', [bw, bh, 0.015], { position: [bx, bh / 2, bz - bd / 2 + 0.008] })
  for (const side of [-1, 1]) {
    b.box('woodDark', [0.03, bh, bd], { position: [bx + side * (bw / 2 - 0.015), bh / 2, bz] })
  }
  const shelves = [0.06, 0.52, 0.98, 1.44, bh - 0.015]
  for (const y of shelves) b.box('woodDark', [bw - 0.06, 0.03, bd], { position: [bx, y, bz] })

  const r = random(42)
  for (let row = 0; row < 4; row++) {
    const base = shelves[row] + 0.015
    let x = bx - bw / 2 + 0.05
    while (x < bx + bw / 2 - 0.1) {
      if (r() < 0.1) {
        // A small ornament instead of books.
        const colour = BOOK_COLORS[Math.floor(r() * BOOK_COLORS.length)]
        if (r() < 0.5) b.sphere('tinted', 0.05, { position: [x + 0.07, base + 0.05, bz] }, colour)
        else
          b.cyl('tinted', 0.035, 0.045, 0.16, { position: [x + 0.07, base + 0.08, bz] }, 12, colour)
        x += 0.15
        continue
      }
      const t = 0.025 + r() * 0.03
      const height = 0.2 + r() * 0.12
      const depth = 0.2 + r() * 0.08
      const lean = r() < 0.07
      b.box(
        'tinted',
        [t, height, depth],
        {
          position: [x + t / 2 + (lean ? 0.04 : 0), base + height / 2, bz + 0.03],
          rotation: [0, 0, lean ? -0.22 : 0],
        },
        BOOK_COLORS[Math.floor(r() * BOOK_COLORS.length)],
      )
      x += t + 0.003 + (lean ? 0.08 : 0)
    }
  }
  b.shadow('shadow', bx, bz + 0.08, 1.85, 0.65)

  // Two file cabinets, binders on the first one.
  const cz = ROOM.minZ + 0.33
  for (const cx of [-3.1, -2.55]) {
    b.box('metal', [0.5, 0.7, 0.55], { position: [cx, 0.37, cz] })
    b.box('dark', [0.48, 0.02, 0.5], { position: [cx, 0.01, cz] })
    b.box('dark', [0.48, 0.008, 0.004], { position: [cx, 0.37, cz + 0.276] })
    for (const y of [0.27, 0.6]) {
      b.box('dark', [0.16, 0.02, 0.02], { position: [cx, y, cz + 0.285] })
      b.box('tinted', [0.08, 0.03, 0.003], { position: [cx, y + 0.05, cz + 0.277] }, '#f2efe8')
    }
  }
  b.shadow('shadow', -2.82, cz + 0.05, 1.3, 0.8)
  ;['#2f4858', '#c8544c', '#d9a441', '#3d5a4c'].forEach((colour, i) => {
    b.box('tinted', [0.06, 0.3, 0.26], { position: [-3.28 + i * 0.065, 0.87, cz] }, colour)
  })
}

/** Plant pots (the leaves sway, see Plants.tsx). */
function pots(b: B) {
  for (const {
    position: [x, y, z],
    kind,
    pot,
  } of PLANTS) {
    const h = POT_HEIGHT[kind]
    const r = POT_RADIUS[kind]
    b.cyl('tinted', r, r * 0.75, h, { position: [x, y + h / 2, z] }, 20, pot)
    b.cyl('tinted', r * 0.9, r * 0.9, 0.01, { position: [x, y + h - 0.015, z] }, 20, '#3b2a1e')
    if (y === 0) b.shadow('shadow', x, z, r * 3.2, r * 3.2)
  }
}
