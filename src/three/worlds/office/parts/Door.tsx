import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, type Group, type Mesh, type MeshBasicMaterial } from 'three'
import { profile } from '../../../../content/profile'
import { useAppStore } from '../../../../state/store'
import { TextBlock } from '../../../ui3d'
import { rigState } from '../../../rigState'
import { DOOR, ROOM } from '../anchors'
import { Builder } from '../kit/builder'
import { glowTexture, haloTexture } from '../kit/textures'
import { officeThemes } from '../themes'

const W = DOOR.width
const H = DOOR.height
const T = 0.045

/**
 * The frosted glass office door with the name decal (plan §3.0). It swings into the room
 * during the intro (rigState.doorOpen), and warm light spills into the corridor as it opens.
 */
export function Door({ metal }: { metal: string }) {
  const hinge = useRef<Group>(null)
  const rails = useMemo(() => {
    const b = new Builder<'rail'>()
    b.box('rail', [0.045, H, T], { position: [0.0225, H / 2, 0] })
    b.box('rail', [0.045, H, T], { position: [W - 0.0225, H / 2, 0] })
    b.box('rail', [W, 0.08, T], { position: [W / 2, H - 0.04, 0] })
    b.box('rail', [W, 0.14, T], { position: [W / 2, 0.07, 0] })
    // A long pull handle on both faces.
    for (const side of [-1, 1]) {
      b.cyl('rail', 0.012, 0.012, 0.55, { position: [W - 0.14, 1.05, side * 0.06] }, 10)
      for (const y of [0.82, 1.28]) {
        b.cyl(
          'rail',
          0.007,
          0.007,
          0.04,
          { position: [W - 0.14, y, side * 0.04], rotation: [Math.PI / 2, 0, 0] },
          6,
        )
      }
    }
    return b.build({}).get('rail')
  }, [])
  useEffect(() => () => rails?.dispose(), [rails])

  useFrame(() => {
    if (hinge.current) hinge.current.rotation.y = rigState.doorOpen * 1.7
  })

  return (
    <group>
      <group ref={hinge} position={[DOOR.x - W / 2, 0, ROOM.maxZ + 0.02]}>
        <mesh geometry={rails}>
          <meshStandardMaterial color={metal} metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[W / 2, H / 2 + 0.03, 0]}>
          <boxGeometry args={[W - 0.08, H - 0.2, 0.012]} />
          <meshStandardMaterial
            color="#e4eef7"
            roughness={0.25}
            transparent
            opacity={0.62}
            depthWrite={false}
          />
        </mesh>
        {/* The decal, on the corridor side. */}
        <group position={[W / 2, 1.5, 0.008]}>
          <TextBlock
            size={0.17}
            font="display"
            anchorX="center"
            anchorY="middle"
            color="accent"
            letterSpacing={0.14}
          >
            {profile.name.toUpperCase()}
          </TextBlock>
          <TextBlock
            size={0.034}
            font="bodyBold"
            anchorX="center"
            anchorY="top"
            color="#39414f"
            letterSpacing={0.12}
            position={[0, -0.12, 0]}
          >
            {profile.shortTitle.toUpperCase()}
          </TextBlock>
        </group>
      </group>
      <Spill />
    </group>
  )
}

/** The pool of warm light on the corridor floor, and a soft glow in the doorway. */
function Spill() {
  const floor = useRef<Mesh>(null)
  const haze = useRef<Mesh>(null)
  useFrame(() => {
    const strength = officeThemes[useAppStore.getState().theme].spill * rigState.doorOpen
    if (floor.current) (floor.current.material as MeshBasicMaterial).opacity = strength
    if (haze.current) (haze.current.material as MeshBasicMaterial).opacity = strength * 0.3
  })
  const material = {
    color: '#ffd7a3',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
  }
  return (
    <group>
      {/* The bright end (top of the texture) sits at the door. */}
      <mesh
        ref={floor}
        position={[DOOR.x, 0.006, ROOM.maxZ + 0.1 + 1.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        userData={{ noBlend: true }}
        renderOrder={2}
      >
        <planeGeometry args={[W + 0.5, 2.4]} />
        <meshBasicMaterial alphaMap={glowTexture()} {...material} />
      </mesh>
      <mesh
        ref={haze}
        position={[DOOR.x, H / 2, ROOM.maxZ + 0.12]}
        userData={{ noBlend: true }}
        renderOrder={2}
      >
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial alphaMap={haloTexture()} {...material} />
      </mesh>
    </group>
  )
}
