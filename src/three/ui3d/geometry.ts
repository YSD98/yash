import { useEffect, useMemo } from 'react'
import { Shape, ShapeGeometry } from 'three'

/** A rounded rectangle centred on the origin, in the XY plane. */
export function useRoundedRect(width: number, height: number, radius: number): ShapeGeometry {
  const geometry = useMemo(() => {
    const w = Math.max(width, 0.0001) / 2
    const h = Math.max(height, 0.0001) / 2
    const r = Math.max(0, Math.min(radius, w, h))
    const shape = new Shape()
    shape.moveTo(-w + r, -h)
    shape.lineTo(w - r, -h)
    shape.quadraticCurveTo(w, -h, w, -h + r)
    shape.lineTo(w, h - r)
    shape.quadraticCurveTo(w, h, w - r, h)
    shape.lineTo(-w + r, h)
    shape.quadraticCurveTo(-w, h, -w, h - r)
    shape.lineTo(-w, -h + r)
    shape.quadraticCurveTo(-w, -h, -w + r, -h)
    return new ShapeGeometry(shape, 6)
  }, [width, height, radius])
  useEffect(() => () => geometry.dispose(), [geometry])
  return geometry
}
