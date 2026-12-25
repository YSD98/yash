import { useMemo, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import { DoubleSide, type Group } from 'three'
import { HOLO_CATEGORIES, type HoloCategory } from '../../../../config/sections'
import { dispatch, dispatchFromPointer } from '../../../../input/actions'
import { useNavStore } from '../../../../state/nav'
import { HitArea } from '../../../greybox/Box'
import { COFFEE_TABLE, officeLayout } from '../anchors'
import { Builder } from '../kit/builder'
import { FAN } from '../props'
import type { OfficePalette } from '../themes'

/** The hologram projector on the coffee table, the category icons, and the ceiling fan. */
export function LoungeProps({
  c,
  holoGlow,
  fixtureGlow,
  accent,
}: {
  c: OfficePalette
  holoGlow: number
  fixtureGlow: number
  accent: string
}) {
  return (
    <group>
      <group position={[COFFEE_TABLE[0], 0.45, COFFEE_TABLE[2]]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.11, 0.13, 0.04, 32]} />
          <meshStandardMaterial color="#2b2f37" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.041, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.004, 32]} />
          <meshStandardMaterial
            color={c.holo}
            emissive={c.holo}
            emissiveIntensity={holoGlow * 0.6}
          />
        </mesh>
      </group>
      <HubIcons c={c} holoGlow={holoGlow} accent={accent} />
      <CeilingFan metal={c.metal} fixtureGlow={fixtureGlow} />
    </group>
  )
}

/** The three hologram category icons, shown in the projects hub. Click one to dive in. */
function HubIcons({ c, holoGlow, accent }: { c: OfficePalette; holoGlow: number; accent: string }) {
  const section = useNavStore((state) => state.section)
  if (section !== 'projects') return null
  return (
    <group>
      {/* Light beam from the projector puck. */}
      <mesh position={[COFFEE_TABLE[0], 0.85, COFFEE_TABLE[2]]}>
        <cylinderGeometry args={[0.62, 0.11, 0.75, 32, 1, true]} />
        <meshBasicMaterial
          color={c.holo}
          transparent
          opacity={0.08}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>
      {HOLO_CATEGORIES.map((category, index) => (
        <HubIcon
          key={category}
          category={category}
          index={index}
          c={c}
          glow={holoGlow}
          accent={accent}
        />
      ))}
    </group>
  )
}

function HubIcon({
  category,
  index,
  c,
  glow,
  accent,
}: {
  category: HoloCategory
  index: number
  c: OfficePalette
  glow: number
  accent: string
}) {
  const group = useRef<Group>(null)
  const [hovered, setHovered] = useState(false)
  const highlighted = useNavStore((state) => state.hubIndex === index)
  useCursor(hovered)
  const position = officeLayout.hubIcons[category]

  useFrame(({ clock }, delta) => {
    if (!group.current) return
    const t = clock.elapsedTime
    group.current.position.y = position[1] + Math.sin(t * 1.6 + index) * 0.025
    group.current.rotation.y = t * 0.6 + index
    easing.damp3(group.current.scale, highlighted || hovered ? 1.3 : 1, 0.15, delta)
  })

  const material = (
    <meshStandardMaterial
      color={c.holo}
      emissive={c.holo}
      emissiveIntensity={glow}
      transparent
      opacity={0.85}
    />
  )
  return (
    <group position={[position[0], 0, position[2]]}>
      <group ref={group}>
        {category === 'arvr' && (
          <>
            <mesh>
              <boxGeometry args={[0.24, 0.12, 0.13]} />
              {material}
            </mesh>
            <mesh position={[0, 0, 0.09]} scale={[1, 0.2, 1]}>
              <torusGeometry args={[0.1, 0.012, 8, 24]} />
              {material}
            </mesh>
          </>
        )}
        {category === 'games' && (
          <>
            <mesh>
              <boxGeometry args={[0.2, 0.1, 0.12]} />
              {material}
            </mesh>
            {[-0.11, 0.11].map((x) => (
              <mesh key={x} position={[x, -0.01, 0]}>
                <sphereGeometry args={[0.07, 16, 12]} />
                {material}
              </mesh>
            ))}
          </>
        )}
        {category === 'web' && (
          <>
            <mesh>
              <boxGeometry args={[0.28, 0.19, 0.02]} />
              {material}
            </mesh>
            <mesh position={[0, 0.075, 0.012]}>
              <boxGeometry args={[0.28, 0.035, 0.01]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.8} />
            </mesh>
          </>
        )}
        <HitArea
          size={[0.34, 0.3, 0.34]}
          onPointerOver={(event) => {
            event.stopPropagation()
            setHovered(true)
            dispatch({ type: 'highlight', index }, 'pointer')
          }}
          onPointerOut={() => setHovered(false)}
          onClick={(event) => {
            event.stopPropagation()
            dispatchFromPointer({ type: 'dive', category })
          }}
        />
      </group>
      {/* Highlight ring under the icon (keyboard, gamepad and hover). */}
      <mesh
        position={[0, position[1] - 0.17, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={highlighted}
      >
        <torusGeometry args={[0.15, 0.008, 8, 40]} />
        <meshBasicMaterial color={accent} />
      </mesh>
    </group>
  )
}

/** A slow ceiling fan over the lounge, with the lounge's ceiling light under it. */
function CeilingFan({ metal, fixtureGlow }: { metal: string; fixtureGlow: number }) {
  const blades = useRef<Group>(null)
  const geometry = useMemo(() => {
    const b = new Builder<'fan'>()
    b.cyl('fan', 0.11, 0.11, 0.08, { position: [0, -0.04, 0] }, 24)
    for (let i = 0; i < 5; i++) {
      b.at({ rotation: [0, (i * Math.PI * 2) / 5, 0] }, () => {
        b.box('fan', [0.06, 0.012, 0.04], { position: [0.13, -0.05, 0] })
        b.rbox('fan', [0.5, 0.012, 0.13], 0.005, {
          position: [0.4, -0.05, 0],
          rotation: [0.12, 0, 0],
        })
      })
    }
    return b.build({}).get('fan')
  }, [])
  useFrame((_, delta) => {
    if (blades.current) blades.current.rotation.y += delta * 1.1
  })
  const [x, y, z] = FAN
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, -0.14, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.28, 8]} />
        <meshStandardMaterial color={metal} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.01, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 0.03, 20]} />
        <meshStandardMaterial color={metal} metalness={0.6} roughness={0.35} />
      </mesh>
      <group ref={blades} position={[0, -0.25, 0]}>
        <mesh geometry={geometry}>
          <meshStandardMaterial color="#2a2d33" roughness={0.6} />
        </mesh>
      </group>
      {/* Light bowl under the fan. */}
      <mesh position={[0, -0.36, 0]}>
        <sphereGeometry args={[0.1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial
          color="#f5f1ea"
          emissive="#ffe4bf"
          emissiveIntensity={fixtureGlow}
          side={DoubleSide}
        />
      </mesh>
    </group>
  )
}
