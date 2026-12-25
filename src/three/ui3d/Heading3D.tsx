import { Center, Text3D } from '@react-three/drei'
import { displayTypeface } from '../../theme/fonts'

/**
 * Extruded 3D lettering (plan §6.4): signage and big headings, in the display font.
 * Centred on its position. Lit by the scene, like real metal or acrylic letters.
 */
export function Heading3D({
  children,
  size,
  depth = size * 0.18,
  color,
  metalness = 0.6,
  roughness = 0.35,
  emissive,
  emissiveIntensity = 0.25,
  letterSpacing = 0.04,
  position,
  rotation,
}: {
  children: string
  /** Letter height (em size) in metres. */
  size: number
  depth?: number
  color: string
  metalness?: number
  roughness?: number
  emissive?: string
  emissiveIntensity?: number
  letterSpacing?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
}) {
  return (
    <group position={position} rotation={rotation}>
      <Center>
        <Text3D
          font={displayTypeface}
          size={size}
          height={depth}
          letterSpacing={size * letterSpacing}
          curveSegments={6}
          bevelEnabled
          bevelSize={size * 0.012}
          bevelThickness={size * 0.012}
          bevelSegments={2}
        >
          {children}
          <meshStandardMaterial
            color={color}
            metalness={metalness}
            roughness={roughness}
            emissive={emissive ?? '#000000'}
            emissiveIntensity={emissive ? emissiveIntensity : 0}
          />
        </Text3D>
      </Center>
    </group>
  )
}
