import { useEffect, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { Box3, Color, ExtrudeGeometry, Vector3 } from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

/**
 * A company logo extruded from its SVG (plan §3.3), in the SVG's own colours, centred on
 * its position and scaled so its larger side is `size`. Each later path in the SVG sits a
 * little further forward, so shapes drawn on top of others stay visible.
 * Suspends while the SVG loads: wrap it in <Suspense>.
 */
export function ExtrudedLogo({
  src,
  size,
  depth = size * 0.12,
  fallbackColor = '#cccccc',
}: {
  /** Path from the site root, e.g. logos/company-a.svg. */
  src: string
  size: number
  depth?: number
  fallbackColor?: string
}) {
  const data = useLoader(SVGLoader, asset(src))

  const { parts, scale, offset } = useMemo(() => {
    const parts = data.paths.flatMap((path, i) => {
      const fill = (path.userData as { style?: { fill?: string } } | undefined)?.style?.fill
      if (fill === 'none') return []
      const color = fill ? new Color().setStyle(fill) : new Color(fallbackColor)
      return path.toShapes().map((shape) => ({
        geometry: new ExtrudeGeometry(shape, {
          depth: 1 + i * 0.35,
          bevelEnabled: false,
          curveSegments: 16,
        }),
        color,
      }))
    })
    const box = new Box3()
    parts.forEach((part) => {
      part.geometry.computeBoundingBox()
      if (part.geometry.boundingBox) box.union(part.geometry.boundingBox)
    })
    const extent = box.getSize(new Vector3())
    const scale = size / Math.max(extent.x, extent.y, 1e-6)
    const offset = box.getCenter(new Vector3())
    return { parts, scale, offset }
  }, [data, size, fallbackColor])

  useEffect(() => () => parts.forEach((part) => part.geometry.dispose()), [parts])

  // SVG y points down: flip it. Depth is scaled separately from the outline.
  return (
    <group scale={[scale, -scale, depth]}>
      <group position={[-offset.x, -offset.y, 0]}>
        {parts.map((part, i) => (
          <mesh key={i} geometry={part.geometry}>
            <meshStandardMaterial color={part.color} roughness={0.35} metalness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
