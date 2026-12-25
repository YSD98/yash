import {
  BoxGeometry,
  BufferAttribute,
  Color,
  CylinderGeometry,
  Euler,
  Matrix4,
  PlaneGeometry,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Vec3 } from '../../types'

/**
 * Builds static scenery from simple shapes and merges it into one geometry per material
 * role, so the whole office costs a handful of draw calls (plan §4.8 budgets).
 *
 * Shapes are placed relative to a transform stack (`at(...)`), like nested groups.
 * Every part gets a vertex colour (white unless given), so roles that use vertex colours
 * (books, pots, small decor) can mix colours in one mesh.
 */

export interface Place {
  position?: Vec3
  rotation?: Vec3
  scale?: Vec3
}

/** How a role's merged geometry gets its texture coordinates. */
export interface RoleUV {
  /** Metres per texture repeat: UVs are projected from world space, so texel size matches. */
  tile?: number
}

const toMatrix = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1] }: Place) =>
  new Matrix4().compose(
    new Vector3(...position),
    new Quaternion().setFromEuler(new Euler(...rotation)),
    new Vector3(...scale),
  )

const white = new Color('#ffffff')

export class Builder<R extends string> {
  private stack: Matrix4[] = [new Matrix4()]
  private parts = new Map<R, BufferGeometry[]>()

  /** Runs `draw` with shapes placed relative to `place` (nested transforms). */
  at(place: Place, draw: () => void) {
    const top = this.stack[this.stack.length - 1]
    this.stack.push(top.clone().multiply(toMatrix(place)))
    draw()
    this.stack.pop()
  }

  /** Adds any geometry (the builder takes ownership of it). */
  add(role: R, geometry: BufferGeometry, place: Place = {}, color?: string) {
    let g = geometry
    if (g.index) {
      g = geometry.toNonIndexed()
      geometry.dispose()
    }
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name)
    }
    const top = this.stack[this.stack.length - 1]
    g.applyMatrix4(top.clone().multiply(toMatrix(place)))
    const c = color ? new Color(color) : white
    const count = g.attributes.position.count
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) colors.set([c.r, c.g, c.b], i * 3)
    g.setAttribute('color', new BufferAttribute(colors, 3))
    const list = this.parts.get(role)
    if (list) list.push(g)
    else this.parts.set(role, [g])
  }

  box(role: R, size: Vec3, place: Place = {}, color?: string) {
    this.add(role, new BoxGeometry(...size), place, color)
  }

  /** A box with rounded edges: cushions, soft furniture, devices. */
  rbox(role: R, size: Vec3, radius: number, place: Place = {}, color?: string) {
    const r = Math.min(radius, size[0] / 2, size[1] / 2, size[2] / 2) * 0.999
    this.add(role, new RoundedBoxGeometry(size[0], size[1], size[2], 3, r), place, color)
  }

  cyl(
    role: R,
    radiusTop: number,
    radiusBottom: number,
    height: number,
    place: Place = {},
    segments = 20,
    color?: string,
  ) {
    this.add(role, new CylinderGeometry(radiusTop, radiusBottom, height, segments), place, color)
  }

  sphere(role: R, radius: number, place: Place = {}, color?: string, segments = 12) {
    this.add(role, new SphereGeometry(radius, segments, Math.ceil(segments * 0.75)), place, color)
  }

  /** A ring in the x/y plane (a mug handle, a clock rim). */
  torus(role: R, radius: number, tube: number, place: Place = {}, color?: string) {
    this.add(role, new TorusGeometry(radius, tube, 8, 20), place, color)
  }

  /** A flat rectangle facing +z (rotate it to face elsewhere). Keeps its own 0–1 UVs. */
  plane(role: R, width: number, height: number, place: Place = {}, color?: string) {
    this.add(role, new PlaneGeometry(width, height), place, color)
  }

  /**
   * A soft contact shadow on the floor under a piece of furniture (role must use the blob
   * texture and keep its UVs).
   */
  shadow(role: R, x: number, z: number, width: number, depth: number, rotationY = 0) {
    this.at({ position: [x, 0.004, z], rotation: [0, rotationY, 0] }, () =>
      this.plane(role, width, depth, { rotation: [-Math.PI / 2, 0, 0] }),
    )
  }

  /** Merges each role's parts into one geometry. */
  build(uv: Partial<Record<R, RoleUV>>): Map<R, BufferGeometry> {
    const out = new Map<R, BufferGeometry>()
    for (const [role, list] of this.parts) {
      const merged = mergeGeometries(list, false)
      for (const g of list) g.dispose()
      if (!merged) continue
      const tile = uv[role]?.tile
      if (tile) projectUVs(merged, tile)
      merged.computeBoundingSphere()
      out.set(role, merged)
    }
    this.parts.clear()
    return out
  }
}

/**
 * Box-projected UVs: each triangle takes its texture coordinates from the two world axes
 * across its face (floor: x/z, walls: x/y or z/y), so a texture keeps the same size on
 * every part of a merged mesh.
 */
function projectUVs(geometry: BufferGeometry, tile: number) {
  const position = geometry.attributes.position
  const uv = geometry.attributes.uv
  const a = new Vector3()
  const b = new Vector3()
  const c = new Vector3()
  const n = new Vector3()
  for (let i = 0; i < position.count; i += 3) {
    a.fromBufferAttribute(position, i)
    b.fromBufferAttribute(position, i + 1)
    c.fromBufferAttribute(position, i + 2)
    n.subVectors(c, b).cross(a.clone().sub(b))
    const ax = Math.abs(n.x)
    const ay = Math.abs(n.y)
    const az = Math.abs(n.z)
    for (let k = 0; k < 3; k++) {
      const p = k === 0 ? a : k === 1 ? b : c
      if (ay >= ax && ay >= az) uv.setXY(i + k, p.x / tile, p.z / tile)
      else if (ax >= az) uv.setXY(i + k, p.z / tile, p.y / tile)
      else uv.setXY(i + k, p.x / tile, p.y / tile)
    }
  }
  uv.needsUpdate = true
}
