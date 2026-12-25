import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'
import { foliage } from '../kit/plants'
import { PLANTS, POT_HEIGHT, type PlantSpot } from '../props'

/** The office plants' leaves, swaying a little (the pots are part of the scenery). */
export function Plants() {
  return (
    <group>
      {PLANTS.map((plant) => (
        <Foliage key={plant.seed} {...plant} />
      ))}
    </group>
  )
}

function Foliage({ position: [x, y, z], kind, seed }: PlantSpot) {
  const mesh = useRef<Mesh>(null)
  useFrame(({ clock }) => {
    if (!mesh.current) return
    const t = clock.elapsedTime * 0.7 + seed * 1.7
    mesh.current.rotation.x = Math.sin(t) * 0.018
    mesh.current.rotation.z = Math.sin(t * 0.8 + 1) * 0.018
  })
  return (
    <mesh ref={mesh} geometry={foliage(kind, seed)} position={[x, y + POT_HEIGHT[kind] - 0.02, z]}>
      <meshStandardMaterial vertexColors roughness={0.8} />
    </mesh>
  )
}
