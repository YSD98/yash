import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import type { Group } from 'three'
import { activeWorld } from '../../config/activeWorld'
import type { SectionId } from '../../config/sections'
import { useNavStore } from '../../state/nav'
import { useAppStore } from '../../state/store'
import { tokens } from '../../theme/tokens'

/**
 * A capsule standing in for Yash's avatar (phase 6) at each view's spot, sitting or
 * standing, so the camera framing can be checked. When the view changes it shrinks away
 * and reappears at the new spot; it never slides through the room (the real avatar walks).
 */
export function AvatarStandIn() {
  const root = useRef<Group>(null)
  const body = useRef<Group>(null)
  const legs = useRef<Group>(null)
  const placedAt = useRef<SectionId | null>(null)
  const accent = tokens[useAppStore((state) => state.theme)].accent

  useFrame((_, delta) => {
    if (!root.current || !body.current || !legs.current) return
    const nav = useNavStore.getState()
    const touring = nav.mode === 'tour'
    const moving = placedAt.current !== nav.section

    // Before the tour starts (or once it has shrunk away), place it at the current spot.
    if (moving && (!touring || root.current.scale.x < 0.02)) {
      const spot = activeWorld.anchors[nav.section].avatar
      root.current.position.set(...spot.position)
      root.current.rotation.y = spot.rotationY
      body.current.position.y = spot.seated ? -0.3 : 0
      legs.current.rotation.x = spot.seated ? -Math.PI / 2 : 0
      placedAt.current = nav.section
    }
    // It steps out of the way while the visitor reads a letter on the wall up close.
    const reading = nav.focus?.type === 'frame'
    const scale = placedAt.current === nav.section && !reading ? 1 : 0
    easing.damp3(root.current.scale, touring ? scale : 1, 0.12, delta)
  })

  return (
    <group ref={root}>
      <group ref={body}>
        <mesh position={[0, 1.05, 0]}>
          <capsuleGeometry args={[0.2, 0.55, 6, 16]} />
          <meshStandardMaterial color="#c9ced8" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.62, 0]}>
          <sphereGeometry args={[0.14, 24, 16]} />
          <meshStandardMaterial color="#e4c9b0" roughness={0.6} />
        </mesh>
        {/* A "nose" shows which way the stand-in faces. */}
        <mesh position={[0, 1.62, 0.14]}>
          <boxGeometry args={[0.05, 0.05, 0.06]} />
          <meshStandardMaterial color={accent} />
        </mesh>
        {/* Legs hinge at the hip: down when standing, forward when seated. */}
        <group ref={legs} position={[0, 0.72, 0]}>
          {[-0.09, 0.09].map((x) => (
            <mesh key={x} position={[x, -0.36, 0]}>
              <capsuleGeometry args={[0.07, 0.6, 4, 10]} />
              <meshStandardMaterial color="#3b4252" roughness={0.7} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}
