import type { BufferGeometry } from 'three'
import type { PlantKind } from '../props'
import { Builder } from './builder'
import { random } from './textures'

/**
 * Plant foliage, generated from flattened spheres (leaves) and thin cylinders (stems), with
 * a vertex colour per leaf. Origin = the top of the pot. One mesh per plant, so it can sway.
 */

const GREENS = ['#4f7a4a', '#5d8c52', '#3f6b3d', '#6a9a5b', '#467043']
const STEM = '#5b4a33'

const cache = new Map<string, BufferGeometry>()

export function foliage(kind: PlantKind, seed: number): BufferGeometry {
  const key = `${kind}:${seed}`
  const cached = cache.get(key)
  if (cached) return cached
  const r = random(seed * 97 + 13)
  const b = new Builder<'leaf'>()
  const green = () => GREENS[Math.floor(r() * GREENS.length)]

  /** One leaf at height y, `reach` out from the stem, facing `yaw`, tipped down by `pitch`. */
  const leaf = (y: number, reach: number, yaw: number, pitch: number, size: number) =>
    b.at({ rotation: [0, yaw, 0] }, () =>
      b.sphere(
        'leaf',
        1,
        {
          position: [0, y, reach],
          rotation: [pitch, 0, 0],
          scale: [size * 0.55, size * 0.1, size],
        },
        green(),
        8,
      ),
    )

  if (kind === 'tall') {
    // A small tree: a trunk with leaves clustered over its top half.
    b.cyl('leaf', 0.012, 0.018, 0.95, { position: [0, 0.475, 0] }, 6, STEM)
    for (let i = 0; i < 30; i++) {
      const y = 0.45 + r() * 0.65
      leaf(y, 0.06 + r() * 0.16, r() * Math.PI * 2, 0.2 + r() * 0.6, 0.09 + r() * 0.05)
    }
  } else if (kind === 'bushy') {
    // Long leaves arching out from the middle.
    for (let i = 0; i < 34; i++) {
      const yaw = r() * Math.PI * 2
      const up = r()
      leaf(0.08 + up * 0.35, 0.08 + (1 - up) * 0.18, yaw, -0.3 + (1 - up) * 1.1, 0.12 + r() * 0.06)
    }
  } else {
    // A succulent rosette.
    for (let i = 0; i < 12; i++) {
      const yaw = (i / 12) * Math.PI * 2 + r() * 0.2
      const inner = i % 2 === 0
      leaf(
        inner ? 0.035 : 0.02,
        inner ? 0.02 : 0.035,
        yaw,
        inner ? -0.7 : -0.25,
        inner ? 0.035 : 0.045,
      )
    }
  }
  const geometry = b.build({}).get('leaf') as BufferGeometry
  cache.set(key, geometry)
  return geometry
}
