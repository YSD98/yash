import { useEffect, useMemo } from 'react'
import { CylinderGeometry, DoubleSide } from 'three'
import { useMediaTexture, type MediaSource } from './media'

interface ScreenProps extends MediaSource {
  position?: [number, number, number]
  rotation?: [number, number, number]
  /** Glow strength: screens look lit in both themes. */
  brightness?: number
}

/** A dark bezel behind a screen. */
function Bezel({ width, height }: { width: number; height: number }) {
  const border = Math.min(width, height) * 0.03
  return (
    <mesh position={[0, 0, -0.012]}>
      <boxGeometry args={[width + border * 2, height + border * 2, 0.02]} />
      <meshStandardMaterial color="#111318" roughness={0.5} metalness={0.3} />
    </mesh>
  )
}

/**
 * A flat 16:9 (or any size) screen showing a video, poster or placeholder (plan §4.10).
 * Used for the AR/VR project videos and the web projector screen.
 */
export function VideoScreen({
  width,
  height,
  bezel = true,
  brightness = 1,
  position,
  rotation,
  ...media
}: ScreenProps & { width: number; height: number; bezel?: boolean }) {
  const texture = useMediaTexture(media)
  return (
    <group position={position} rotation={rotation}>
      {bezel && <Bezel width={width} height={height} />}
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={texture}
          toneMapped={false}
          color={[brightness, brightness, brightness]}
        />
      </mesh>
    </group>
  )
}

/**
 * A large curved screen: a slice of a cylinder seen from inside, centred on its position
 * (the middle of the curve). Used for the games' showcase videos.
 */
export function CurvedScreen({
  radius,
  arc,
  height,
  brightness = 1,
  position,
  rotation,
  ...media
}: ScreenProps & {
  radius: number
  /** Angle the screen covers, in radians. */
  arc: number
  height: number
}) {
  const texture = useMediaTexture(media)
  const geometry = useMemo(() => {
    // Facing +z towards the viewer: the slice is centred on the -z side of the cylinder.
    const g = new CylinderGeometry(radius, radius, height, 64, 1, true, Math.PI - arc / 2, arc)
    // Seen from inside, the texture runs backwards: mirror the u coordinate.
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i))
    g.translate(0, 0, radius)
    return g
  }, [radius, arc, height])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geometry}>
        <meshBasicMaterial
          map={texture}
          side={DoubleSide}
          toneMapped={false}
          color={[brightness, brightness, brightness]}
        />
      </mesh>
    </group>
  )
}
