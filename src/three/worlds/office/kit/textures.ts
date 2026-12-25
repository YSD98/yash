import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three'

/**
 * Textures drawn in code, once, on first use. Surface maps are near-white greyscale: the
 * material's colour (from the theme palette) tints them, so the day/night blend still works.
 * Masks (shadows, edges, glows) are white shapes on black, used as alpha maps.
 */

type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void

const cache = new Map<string, Texture>()

/** A seeded random source, so the generated textures are the same on every visit. */
export function random(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return (s >>> 0) / 4294967296
  }
}

function make(key: string, w: number, h: number, draw: Draw, colour = true, repeat = true) {
  const cached = cache.get(key)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext('2d')
  if (g) draw(g, w, h)
  const texture = new CanvasTexture(canvas)
  if (colour) texture.colorSpace = SRGBColorSpace
  if (repeat) texture.wrapS = texture.wrapT = RepeatWrapping
  texture.anisotropy = 4
  cache.set(key, texture)
  return texture
}

const grey = (v: number) => {
  const c = Math.round(Math.max(0, Math.min(1, v)) * 255)
  return `rgb(${c},${c},${c})`
}

/** Fine speckle: keeps large flat areas from looking like plastic. */
function speckle(g: CanvasRenderingContext2D, w: number, h: number, amount: number, seed: number) {
  const r = random(seed)
  for (let i = 0; i < w * h * 0.04; i++) {
    g.fillStyle = `rgba(0,0,0,${r() * amount})`
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2)
  }
}

/** Floor planks: 4 rows per tile, staggered joints, faint grain. One tile = 2.4 m. */
export const floorTexture = () =>
  make('floor', 512, 512, (g, w, h) => {
    const r = random(7)
    const rows = 8
    const rh = h / rows
    for (let row = 0; row < rows; row++) {
      let x = -r() * w * 0.5
      while (x < w) {
        const length = w * (0.35 + r() * 0.3)
        g.fillStyle = grey(0.84 + r() * 0.14)
        g.fillRect(x, row * rh, length, rh)
        // Grain streaks along the plank.
        for (let i = 0; i < 7; i++) {
          g.strokeStyle = `rgba(60,40,20,${0.04 + r() * 0.06})`
          g.lineWidth = 1
          g.beginPath()
          const y = row * rh + r() * rh
          g.moveTo(x, y)
          g.bezierCurveTo(
            x + length * 0.3,
            y + r() * 4 - 2,
            x + length * 0.7,
            y + r() * 4 - 2,
            x + length,
            y,
          )
          g.stroke()
        }
        g.fillStyle = 'rgba(0,0,0,0.35)'
        g.fillRect(x, row * rh, 1.5, rh)
        x += length
      }
      g.fillStyle = 'rgba(0,0,0,0.3)'
      g.fillRect(0, row * rh, w, 1.5)
    }
  })

/** Furniture wood: long soft grain. One tile = 1 m. */
export const woodTexture = () =>
  make('wood', 256, 256, (g, w, h) => {
    const r = random(11)
    g.fillStyle = grey(0.92)
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 60; i++) {
      const y = r() * h
      g.strokeStyle = `rgba(70,45,25,${0.03 + r() * 0.08})`
      g.lineWidth = 1 + r() * 2
      g.beginPath()
      g.moveTo(0, y)
      g.bezierCurveTo(w * 0.33, y + r() * 10 - 5, w * 0.66, y + r() * 10 - 5, w, y)
      g.stroke()
    }
  })

/** Plaster: a very light mottle. One tile = 2 m. */
export const plasterTexture = () =>
  make('plaster', 256, 256, (g, w, h) => {
    g.fillStyle = grey(0.97)
    g.fillRect(0, 0, w, h)
    speckle(g, w, h, 0.05, 3)
  })

/** Woven fabric. One tile = 0.4 m. */
export const fabricTexture = () =>
  make('fabric', 128, 128, (g, w, h) => {
    g.fillStyle = grey(0.95)
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < w; i += 2) {
      g.fillStyle = `rgba(0,0,0,${i % 4 ? 0.05 : 0.1})`
      g.fillRect(i, 0, 1, h)
      g.fillRect(0, i, w, 1)
    }
    speckle(g, w, h, 0.08, 5)
  })

/** The lounge rug: a border, a field and a few stripes. Stretched over the rug once. */
export const rugTexture = () =>
  make(
    'rug',
    512,
    512,
    (g, w, h) => {
      g.fillStyle = grey(1)
      g.fillRect(0, 0, w, h)
      g.fillStyle = grey(0.72)
      g.fillRect(18, 18, w - 36, h - 36)
      g.fillStyle = grey(0.9)
      g.fillRect(30, 30, w - 60, h - 60)
      for (let i = 0; i < 5; i++) {
        g.fillStyle = grey(i % 2 ? 0.8 : 0.86)
        g.fillRect(30, 110 + i * 64, w - 60, 22)
      }
      speckle(g, w, h, 0.1, 9)
    },
    true,
    false,
  )

/** A soft round blob (white centre, black edge): contact shadows under furniture. */
export const blobTexture = () =>
  make(
    'blob',
    128,
    128,
    (g, w, h) => {
      g.fillStyle = '#000'
      g.fillRect(0, 0, w, h)
      const gradient = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
      gradient.addColorStop(0, '#fff')
      gradient.addColorStop(0.5, '#999')
      gradient.addColorStop(1, '#000')
      g.fillStyle = gradient
      g.fillRect(0, 0, w, h)
    },
    false,
    false,
  )

/** A gradient from white (v = 0) to black (v = 1): soft shading where walls meet. */
export const edgeTexture = () =>
  make(
    'edge',
    4,
    64,
    (g, w, h) => {
      const gradient = g.createLinearGradient(0, h, 0, 0)
      gradient.addColorStop(0, '#fff')
      gradient.addColorStop(1, '#000')
      g.fillStyle = gradient
      g.fillRect(0, 0, w, h)
    },
    false,
    false,
  )

/** A cone of light, bright at the top (v = 1): picture lights and the door spill. */
export const glowTexture = () =>
  make(
    'glow',
    128,
    128,
    (g, w, h) => {
      g.fillStyle = '#000'
      g.fillRect(0, 0, w, h)
      const gradient = g.createRadialGradient(w / 2, 0, 0, w / 2, 0, h)
      gradient.addColorStop(0, '#fff')
      gradient.addColorStop(0.55, '#555')
      gradient.addColorStop(1, '#000')
      g.fillStyle = gradient
      g.fillRect(0, 0, w, h)
    },
    false,
    false,
  )

/** A round halo: the sign backlight. */
export const haloTexture = () =>
  make(
    'halo',
    128,
    64,
    (g, w, h) => {
      g.fillStyle = '#000'
      g.fillRect(0, 0, w, h)
      g.save()
      g.scale(1, h / w)
      const gradient = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
      gradient.addColorStop(0, '#fff')
      gradient.addColorStop(0.6, '#444')
      gradient.addColorStop(1, '#000')
      g.fillStyle = gradient
      g.fillRect(0, 0, w, w)
      g.restore()
    },
    false,
    false,
  )
