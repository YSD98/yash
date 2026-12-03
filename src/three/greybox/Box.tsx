import type { ThreeElements } from '@react-three/fiber'

type MeshProps = ThreeElements['mesh']

export interface BoxProps extends Omit<MeshProps, 'args' | 'children'> {
  size: [number, number, number]
  color: string
  /** Glow colour (screens, LEDs, hologram); off when omitted. */
  emissive?: string
  emissiveIntensity?: number
  opacity?: number
}

/** A plain coloured box: the building block of the greybox office (phase 2 only). */
export function Box({ size, color, emissive, emissiveIntensity = 1, opacity, ...mesh }: BoxProps) {
  return (
    <mesh {...mesh}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        emissive={emissive ?? '#000000'}
        emissiveIntensity={emissive ? emissiveIntensity : 0}
        roughness={0.85}
        transparent={opacity !== undefined}
        opacity={opacity ?? 1}
        depthWrite={opacity === undefined}
      />
    </mesh>
  )
}

/** An invisible mesh that still receives pointer events (a bigger, simpler hit area). */
export function HitArea({
  size,
  ...mesh
}: Omit<MeshProps, 'args' | 'children'> & { size: [number, number, number] }) {
  return (
    <mesh {...mesh}>
      <boxGeometry args={size} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}
