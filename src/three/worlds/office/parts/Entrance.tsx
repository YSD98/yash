import { useLayoutEffect, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import type { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three'
import { dispatchFromPointer } from '../../../../input/actions'
import { useNavStore } from '../../../../state/nav'
import { useAppStore } from '../../../../state/store'
import { HitArea } from '../../../greybox/Box'
import { officeLayout } from '../anchors'
import { LIGHT_SWITCH } from '../props'
import { ThemeToggleArea } from './ThemeToggleArea'

/** By the door: the light switch (theme toggle) and, in Contact, the tablet. */
export function EntranceProps({ plate, accent }: { plate: string; accent: string }) {
  return (
    <group>
      <LightSwitch plate={plate} />
      <Tablet plate={plate} accent={accent} />
    </group>
  )
}

/** The light switch by the door: flips with the theme, and a click toggles it. */
function LightSwitch({ plate }: { plate: string }) {
  const dark = useAppStore((state) => state.theme) === 'dark'
  const rocker = useRef<Group>(null)
  const hovered = useRef(false)
  useFrame((_, delta) => {
    if (!rocker.current) return
    // Lights on (night) = rocker up.
    easing.damp(rocker.current.rotation, 'x', dark ? -0.35 : 0.35, 0.08, delta)
    easing.damp3(rocker.current.scale, hovered.current ? 1.15 : 1, 0.1, delta)
  })
  return (
    <group position={LIGHT_SWITCH}>
      <mesh>
        <boxGeometry args={[0.08, 0.12, 0.02]} />
        <meshStandardMaterial color={plate} roughness={0.5} />
      </mesh>
      <group ref={rocker} position={[0, 0, -0.015]}>
        <mesh>
          <boxGeometry args={[0.03, 0.055, 0.014]} />
          <meshStandardMaterial color={plate} roughness={0.4} />
        </mesh>
      </group>
      <ThemeToggleArea size={[0.16, 0.2, 0.08]} onHover={(value) => (hovered.current = value)} />
    </group>
  )
}

/** Contact: the tablet the avatar holds out. Click it to take it (focus "tablet"). */
function Tablet({ plate, accent }: { plate: string; accent: string }) {
  const section = useNavStore((state) => state.section)
  const taken = useNavStore((state) => state.focus?.type === 'tablet')
  const [hovered, setHovered] = useState(false)
  const group = useRef<Group>(null)
  const screen = useRef<Mesh<BoxGeometry, MeshStandardMaterial>>(null)
  useCursor(hovered && !taken)
  const camera = officeLayout.anchors.contact.camera.position

  useLayoutEffect(() => {
    group.current?.lookAt(camera[0], camera[1], camera[2])
  })
  useFrame(({ clock }) => {
    if (!screen.current) return
    // Pulses "tap to view" until the visitor takes it.
    screen.current.material.emissiveIntensity = taken
      ? 0.9
      : 0.5 + Math.sin(clock.elapsedTime * 3) * 0.3
  })

  if (section !== 'contact') return null
  return (
    <group ref={group} position={officeLayout.tablet.position}>
      <mesh>
        <boxGeometry args={[0.28, 0.2, 0.014]} />
        <meshStandardMaterial color="#16181d" roughness={0.4} />
      </mesh>
      <mesh ref={screen} position={[0, 0, 0.008]}>
        <boxGeometry args={[0.25, 0.17, 0.002]} />
        <meshStandardMaterial color={plate} emissive={accent} emissiveIntensity={0.5} />
      </mesh>
      <HitArea
        size={[0.34, 0.26, 0.06]}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => {
          event.stopPropagation()
          dispatchFromPointer({ type: 'takeTablet' })
        }}
      />
    </group>
  )
}
