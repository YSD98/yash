import { useRef, useState, type ReactNode } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import type { Group } from 'three'
import { useAppStore } from '../../state/store'
import { tokens } from '../../theme/tokens'

/**
 * A round 3D HUD button (sizes in CSS pixels). The icon is drawn by `children`, which get
 * the current icon colour (accent while hovered).
 */
export function HudButton({
  position,
  radius = 20,
  onPress,
  children,
}: {
  position: [number, number, number]
  radius?: number
  onPress: () => void
  children: (color: string) => ReactNode
}) {
  const group = useRef<Group>(null)
  const [hovered, setHovered] = useState(false)
  const theme = tokens[useAppStore((state) => state.theme)]
  useCursor(hovered)

  useFrame((_, delta) => {
    if (group.current) easing.damp3(group.current.scale, hovered ? 1.12 : 1, 0.12, delta)
  })

  return (
    <group
      ref={group}
      position={position}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation()
        onPress()
      }}
    >
      <mesh>
        <circleGeometry args={[radius, 40]} />
        <meshBasicMaterial color={theme.panel} transparent opacity={0.88} />
      </mesh>
      {children(hovered ? theme.accent : theme.fg)}
    </group>
  )
}

/** A filled triangle pointing left or right (HUD icon). A 3-segment circle points along +x. */
export function Arrow({
  dir,
  color,
  size = 9,
}: {
  dir: 'left' | 'right'
  color: string
  size?: number
}) {
  return (
    <mesh
      position={[dir === 'left' ? -1.5 : 1.5, 0, 1]}
      rotation={[0, 0, dir === 'left' ? Math.PI : 0]}
    >
      <circleGeometry args={[size, 3]} />
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

/** An "×" (HUD icon). */
export function Cross({ color, size = 15 }: { color: string; size?: number }) {
  return (
    <>
      {[Math.PI / 4, -Math.PI / 4].map((angle) => (
        <mesh key={angle} position={[0, 0, 1]} rotation={[0, 0, angle]} scale={[size, 2.6, 1]}>
          <planeGeometry />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
    </>
  )
}
