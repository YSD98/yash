import { useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import type { Group } from 'three'
import { SECTIONS, type SectionId } from '../../config/sections'
import { dispatchFromPointer } from '../../input/actions'
import { useNavStore } from '../../state/nav'
import { useAppStore } from '../../state/store'
import { tokens } from '../../theme/tokens'

const GAP = 26
const MARGIN = 26

/**
 * One dot per view down the right edge (plan §4.4): the current one is larger and in the
 * accent colour. Clicking a dot flies there.
 */
export function NavDots3D() {
  const size = useThree((state) => state.size)
  const current = useNavStore((state) => state.section)
  const top = ((SECTIONS.length - 1) * GAP) / 2
  return (
    <group position={[size.width / 2 - MARGIN, 0, 0]}>
      {SECTIONS.map((section, i) => (
        <Dot key={section} section={section} y={top - i * GAP} active={section === current} />
      ))}
    </group>
  )
}

function Dot({ section, y, active }: { section: SectionId; y: number; active: boolean }) {
  const dot = useRef<Group>(null)
  const [hovered, setHovered] = useState(false)
  const theme = tokens[useAppStore((state) => state.theme)]
  useCursor(hovered)

  useFrame((_, delta) => {
    if (dot.current) easing.damp3(dot.current.scale, active ? 1.6 : hovered ? 1.3 : 1, 0.12, delta)
  })

  return (
    <group position={[0, y, 0]}>
      <group ref={dot}>
        <mesh>
          <circleGeometry args={[4.5, 24]} />
          <meshBasicMaterial
            color={active || hovered ? theme.accent : theme.fg}
            transparent
            opacity={active ? 1 : 0.55}
          />
        </mesh>
      </group>
      {/* A larger invisible hit area, easier to tap. */}
      <mesh
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => {
          event.stopPropagation()
          dispatchFromPointer({ type: 'goto', section })
        }}
      >
        <circleGeometry args={[12, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}
