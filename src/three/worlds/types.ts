import type { ComponentType } from 'react'
import type { HoloCategory, SectionId } from '../../config/sections'

export type Vec3 = [number, number, number]

export interface CameraPose {
  position: Vec3
  target: Vec3
}

/** Where the avatar waits in a view. rotationY 0 faces +z. */
export interface AvatarSpot {
  position: Vec3
  rotationY: number
  seated: boolean
}

/** Where a view's 3D content sits, and which way it faces (rotation in radians). */
export interface ContentAnchor {
  position: Vec3
  rotation: Vec3
}

/** One view's anchors (plan §4.3). */
export interface SectionAnchor {
  camera: CameraPose
  avatar: AvatarSpot
  /** hero: the wall sign · projects: the hologram · experience: the wall · about: the
   * speech callout, beside the avatar's head · contact: the tablet. */
  content: ContentAnchor
  /**
   * Optional: the area (metres, around the camera target) the view must show. The camera
   * then moves along its line of sight to frame it on every screen shape, instead of
   * staying at its authored distance.
   */
  fit?: { width: number; height: number }
}

/** A picture frame on a wall. `normal` points out of the wall, towards the viewer. */
export interface FrameSlot {
  position: Vec3
  size: [number, number]
  normal: Vec3
}

/**
 * The swappable world contract (plan §4.3). The camera rig, the avatar and the section
 * content only use these anchors, never the world's furniture, so a new environment is a
 * new folder in worlds/ plus a one-line change in config/activeWorld.ts.
 * Later (phase 5) the anchors come from named empties in the world's GLB.
 */
export interface WorldDefinition {
  id: string
  /** The environment: room, furniture and props. */
  Component: ComponentType
  /** The door intro: the camera starts here, then passes through these points. */
  intro: { start: CameraPose; through: Vec3[] }
  anchors: Record<SectionId, SectionAnchor>
  /** The hologram category icons over the coffee table; the camera dives into them. */
  hubIcons: Record<HoloCategory, Vec3>
  /** The three project spaces, far from the office in the same scene. */
  holoSpaces: Record<HoloCategory, { origin: Vec3; camera: CameraPose }>
  /** Wall-of-fame slots for experience frames, in content order. */
  experienceFrames: (count: number) => FrameSlot[]
  /** The smaller frames around them (education, awards, photos), in content order. */
  supportingFrames: FrameSlot[]
  /** The tablet the avatar holds out in Contact, and the close-up when the visitor takes it. */
  tablet: { position: Vec3; focus: CameraPose }
  /**
   * Walking routes for the avatar between views, around the furniture (plan §4.7.1), as
   * floor points from one avatar spot to the next. Keyed "from>to"; walk a route backwards
   * for the return trip. Used from phase 6.
   */
  avatarPaths: Partial<Record<`${SectionId}>${SectionId}`, Vec3[]>>
}
