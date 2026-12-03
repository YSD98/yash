import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import { useAppStore } from '../../state/store'
import { tokens } from '../../theme/tokens'
import { rigState } from '../rigState'

/**
 * A full-screen fade over everything, driven by the camera rig (rigState.fade). It covers
 * the cuts into and out of the project spaces, and every move with reduced motion.
 * Phase 7 adds the hologram "glitch" look for the dives.
 */
export function ScreenFade() {
  const mesh = useRef<Mesh<PlaneGeometry, MeshBasicMaterial>>(null)
  const size = useThree((state) => state.size)
  const color = tokens[useAppStore((state) => state.theme)].bg

  useFrame(() => {
    if (!mesh.current) return
    mesh.current.visible = rigState.fade > 0.001
    mesh.current.material.opacity = rigState.fade
  })

  return (
    <mesh ref={mesh} position={[0, 0, 50]} renderOrder={1000} visible={false} raycast={() => null}>
      <planeGeometry args={[size.width + 4, size.height + 4]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  )
}
