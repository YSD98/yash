import { CanvasTexture, RepeatWrapping, type Texture } from 'three'
import type { Vec3 } from '../../types'
import { random } from './textures'

/**
 * The city outside the windows, drawn in code: rows of building silhouettes, a mask of
 * lit windows for each row, the sky gradient, the horizon haze and clouds. All are white
 * shapes on black, used as alpha maps, so the colours come from the theme (and blend).
 */

/** One row of buildings, as a flat card at distance `z`. */
export interface SkylineLayer {
  z: number
  /** Card size and centre height, in metres. */
  width: number
  bottom: number
  top: number
  /** Building heights (tops) range, in metres (world y). */
  low: number
  high: number
  seed: number
}

export const FAR_LAYER: SkylineLayer = {
  z: -40,
  width: 150,
  bottom: -25,
  top: 15,
  low: -7,
  high: 7,
  seed: 21,
}
export const NEAR_LAYER: SkylineLayer = {
  z: -22,
  width: 95,
  bottom: -20,
  top: 10,
  low: -9,
  high: 5,
  seed: 22,
}

interface Building {
  x: number
  width: number
  top: number
}

/** Silhouette resolution; the lit windows use a finer canvas (LX × LY). */
const PX = 1024
const PY = 256
const LX = 2048
const LY = 512

function buildingsFor(layer: SkylineLayer): Building[] {
  const r = random(layer.seed)
  const list: Building[] = []
  let x = -layer.width / 2
  while (x < layer.width / 2) {
    const width = 2.5 + r() * 6
    const tall = r() < 0.12
    const top = tall ? layer.high + r() * 4 : layer.low + r() * (layer.high - layer.low)
    list.push({ x, width, top })
    x += width + (r() < 0.3 ? r() * 2 : 0)
  }
  return list
}

const cache = new Map<string, { silhouette: Texture; lights: Texture; beacons: Vec3[] }>()

function canvas(w: number, h: number) {
  const element = document.createElement('canvas')
  element.width = w
  element.height = h
  const g = element.getContext('2d') as CanvasRenderingContext2D
  g.fillStyle = '#000'
  g.fillRect(0, 0, w, h)
  return { element, g }
}

/** The silhouette and lit-window masks for one row, plus beacon spots on the tallest roofs. */
export function skyline(layer: SkylineLayer) {
  const key = `${layer.seed}`
  const cached = cache.get(key)
  if (cached) return cached
  const sx = PX / layer.width
  const sy = PY / (layer.top - layer.bottom)
  const toX = (x: number) => (x + layer.width / 2) * sx
  const toY = (y: number) => (layer.top - y) * sy

  const shape = canvas(PX, PY)
  const light = canvas(LX, LY)
  const lx = LX / layer.width
  const ly = LY / (layer.top - layer.bottom)
  const r = random(layer.seed * 7)
  const beacons: Vec3[] = []
  shape.g.fillStyle = '#fff'
  for (const b of buildingsFor(layer)) {
    const left = toX(b.x)
    const w = b.width * sx
    const top = toY(b.top)
    shape.g.fillRect(left, top, w, PY - top)
    // Some roofs get a setback or an antenna.
    if (r() < 0.3) shape.g.fillRect(left + w * 0.2, top - 3, w * 0.6, 3)
    if (b.top > layer.high - 1 && r() < 0.6) {
      shape.g.fillRect(left + w / 2 - 0.5, top - 10, 1, 10)
      beacons.push([b.x + b.width / 2, b.top + 10 / sy, layer.z + 0.1])
    }
    // Lit windows: small cells (about 0.35 × 0.45 m), around a third of them on, and now
    // and then a whole floor left on.
    const cell = Math.max(3, Math.round(0.35 * lx))
    const rowH = Math.max(4, Math.round(0.45 * ly))
    const lLeft = (b.x + layer.width / 2) * lx
    const lWidth = b.width * lx
    for (let y = (layer.top - b.top) * ly + 4; y < LY - 2; y += rowH) {
      const floorOn = r() < 0.06
      for (let x = lLeft + 2; x < lLeft + lWidth - cell; x += cell) {
        if (floorOn || r() < 0.3) {
          light.g.fillStyle = r() < 0.75 ? '#fff' : '#8a8a8a'
          light.g.fillRect(Math.round(x), Math.round(y), cell - 2, rowH - 3)
        }
      }
    }
  }
  const result = {
    silhouette: new CanvasTexture(shape.element),
    lights: new CanvasTexture(light.element),
    beacons,
  }
  cache.set(key, result)
  return result
}

const single = new Map<string, Texture>()

function once(key: string, make: () => Texture) {
  let texture = single.get(key)
  if (!texture) single.set(key, (texture = make()))
  return texture
}

/** Vertical gradient: light at the horizon (bottom), a little darker overhead. */
export const skyTexture = () =>
  once('sky', () => {
    const { element, g } = canvas(4, 128)
    const gradient = g.createLinearGradient(0, 128, 0, 0)
    gradient.addColorStop(0, '#ffffff')
    gradient.addColorStop(0.45, '#e0e0e0')
    gradient.addColorStop(1, '#a8a8a8')
    g.fillStyle = gradient
    g.fillRect(0, 0, 4, 128)
    return new CanvasTexture(element)
  })

/** Alpha: strong at the bottom, gone at the top. */
export const hazeTexture = () =>
  once('haze', () => {
    const { element, g } = canvas(4, 128)
    const gradient = g.createLinearGradient(0, 128, 0, 0)
    gradient.addColorStop(0, '#ffffff')
    gradient.addColorStop(0.4, '#888888')
    gradient.addColorStop(1, '#000000')
    g.fillStyle = gradient
    g.fillRect(0, 0, 4, 128)
    return new CanvasTexture(element)
  })

/** Soft clouds made of overlapping puffs; repeats sideways so they can drift. */
export const cloudTexture = () =>
  once('clouds', () => {
    const { element, g } = canvas(512, 256)
    const r = random(31)
    for (let c = 0; c < 9; c++) {
      const cx = r() * 512
      const cy = 60 + r() * 140
      for (let p = 0; p < 9; p++) {
        const x = cx + (r() - 0.5) * 120
        const y = cy + (r() - 0.5) * 22
        const radius = 14 + r() * 26
        for (const dx of [-512, 0, 512]) {
          const gradient = g.createRadialGradient(x + dx, y, 0, x + dx, y, radius)
          gradient.addColorStop(0, 'rgba(255,255,255,0.55)')
          gradient.addColorStop(1, 'rgba(255,255,255,0)')
          g.fillStyle = gradient
          g.fillRect(x + dx - radius, y - radius, radius * 2, radius * 2)
        }
      }
    }
    const texture = new CanvasTexture(element)
    texture.wrapS = RepeatWrapping
    return texture
  })

/** Star positions on the sky card. */
export function starPositions(count: number, z: number): Float32Array {
  const r = random(41)
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    out.set([(r() - 0.5) * 200, 4 + r() * r() * 50, z], i * 3)
  }
  return out
}
