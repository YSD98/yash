import type { ThreeElements } from '@react-three/fiber'
import { useRoundedRect } from './geometry'

export interface PanelProps extends Omit<ThreeElements['group'], 'children'> {
  width: number
  height: number
  radius?: number
  color: string
  opacity?: number
  /** An outline drawn just outside the panel. */
  borderColor?: string
  borderWidth?: number
  /** Lit by the scene (paper, signs) instead of flat UI colour. */
  lit?: boolean
  /** With lit: a little self-glow, so it stays readable in a dark room. */
  glow?: number
}

/**
 * A flat rounded panel: the background of cards, buttons, tags and the HUD. Centred on its
 * position. Units are whatever the parent uses (metres in the room, CSS pixels in the HUD).
 */
export function Panel({
  width,
  height,
  radius = Math.min(width, height) * 0.12,
  color,
  opacity = 1,
  borderColor,
  borderWidth = 0,
  lit = false,
  glow = 0,
  ...group
}: PanelProps) {
  const face = useRoundedRect(width, height, radius)
  const border = useRoundedRect(
    width + borderWidth * 2,
    height + borderWidth * 2,
    radius + borderWidth,
  )
  const transparent = opacity < 1
  return (
    <group {...group}>
      {borderColor && borderWidth > 0 && (
        <mesh geometry={border} position={[0, 0, -borderWidth * 0.05]} renderOrder={-1}>
          <meshBasicMaterial
            color={borderColor}
            toneMapped={false}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
      )}
      <mesh geometry={face}>
        {lit ? (
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={glow}
            roughness={0.9}
            transparent={transparent}
            opacity={opacity}
          />
        ) : (
          <meshBasicMaterial
            color={color}
            toneMapped={false}
            transparent={transparent}
            opacity={opacity}
            depthWrite={!transparent}
          />
        )}
      </mesh>
    </group>
  )
}
