import { useState } from 'react'
import { BackSide, DoubleSide, Quaternion, Vector3 } from 'three'
import { activeWorld } from '../../config/activeWorld'
import type { HoloCategory } from '../../config/sections'
import { projects, slideCount } from '../../content/projects'
import { useNavStore, type HoloFocus } from '../../state/nav'
import { useAppStore } from '../../state/store'
import { tokens } from '../../theme/tokens'
import { Box } from '../greybox/Box'
import type { Vec3 } from '../worlds/types'
import { ITEM_COLORS } from '../worlds/office/palette'

/**
 * Greybox versions of the three project spaces (plan §3.2). They sit far below the office
 * in the same scene; only the space being entered, shown or left is mounted.
 * Each item gets its own colour, and dots show which item and slide is on.
 */
export function HoloSpaces() {
  const focus = useNavStore((state) => state.focus)
  const space = useNavStore((state) => state.space)
  // Remember the last item per category, so a space keeps its content while fading out.
  const [last, setLast] = useState<Partial<Record<HoloCategory, HoloFocus>>>({})
  if (focus?.type === 'holo' && last[focus.category] !== focus) {
    setLast({ ...last, [focus.category]: focus })
  }

  const mounted = new Set<HoloCategory>()
  if (focus?.type === 'holo') mounted.add(focus.category)
  if (space) mounted.add(space)

  return (
    <>
      {[...mounted].map((category) => (
        <Space
          key={category}
          focus={last[category] ?? { type: 'holo', category, index: 0, slide: 0 }}
        />
      ))}
    </>
  )
}

function Space({ focus }: { focus: HoloFocus }) {
  const { origin } = activeWorld.holoSpaces[focus.category]
  const dark = useAppStore((state) => state.theme) === 'dark'
  const items = projects[focus.category]
  return (
    <group position={origin}>
      {/* Enclosure, floor grid and light. */}
      <mesh position={[0, 4, 0]}>
        <sphereGeometry args={[14, 32, 16]} />
        <meshBasicMaterial color={dark ? '#0a0f1f' : '#dbe7f5'} side={BackSide} />
      </mesh>
      <gridHelper args={[24, 24, dark ? '#38bdf8' : '#0ea5e9', dark ? '#1e293b' : '#94a3b8']} />
      <ambientLight intensity={dark ? 0.6 : 1.2} />
      <pointLight position={[0, 4, 4]} intensity={dark ? 25 : 35} />
      {focus.category === 'arvr' && <ArVrItem index={focus.index} />}
      {focus.category === 'games' && <GamesItem index={focus.index} />}
      {focus.category === 'web' && <WebItem index={focus.index} slide={focus.slide} />}
      <Dots count={items.length} active={focus.index} position={[0, 0.62, 0.5]} />
    </group>
  )
}

/** Two floating panels: a video on the left, the info on the right. */
function ArVrItem({ index }: { index: number }) {
  const color = ITEM_COLORS[index % ITEM_COLORS.length]
  return (
    <group>
      <Box
        size={[1.7, 1.0, 0.04]}
        position={[-1.0, 1.6, 0]}
        rotation={[0, 0.28, 0]}
        color={color}
        emissive={color}
        emissiveIntensity={0.5}
      />
      <group position={[1.0, 1.6, 0]} rotation={[0, -0.28, 0]}>
        <Box size={[1.5, 1.0, 0.04]} color="#f1f5f9" opacity={0.9} />
        <Box size={[1.0, 0.1, 0.02]} position={[-0.15, 0.32, 0.03]} color={color} />
        {[0.1, -0.05, -0.2].map((y) => (
          <Box key={y} size={[1.2, 0.05, 0.02]} position={[0, y, 0.03]} color="#94a3b8" />
        ))}
      </group>
    </group>
  )
}

/** A large curved screen (a slice of a cylinder, seen from inside). */
function GamesItem({ index }: { index: number }) {
  const color = ITEM_COLORS[index % ITEM_COLORS.length]
  const radius = 3.2
  return (
    <group>
      <mesh position={[0, 1.7, radius - 0.2]}>
        <cylinderGeometry args={[radius, radius, 1.5, 48, 1, true, Math.PI - 0.55, 1.1]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          side={DoubleSide}
        />
      </mesh>
      <Box size={[2.2, 0.16, 0.04]} position={[0, 0.78, 0.1]} color="#e2e8f0" />
    </group>
  )
}

const PROJECTOR: Vec3 = [0, 3.3, 2.6]
const SCREEN: Vec3 = [0, 1.8, -0.2]

/** The projector's light cone: a cylinder from the screen (wide end) to the projector. */
const CONE = (() => {
  const from = new Vector3(...SCREEN)
  const direction = new Vector3(...PROJECTOR).sub(from)
  return {
    position: from.clone().addScaledVector(direction, 0.5),
    quaternion: new Quaternion().setFromUnitVectors(
      new Vector3(0, 1, 0),
      direction.clone().normalize(),
    ),
    length: direction.length(),
  }
})()

/** A projector shining onto a flat screen; each project is a deck of slides. */
function WebItem({ index, slide }: { index: number; slide: number }) {
  const color = ITEM_COLORS[index % ITEM_COLORS.length]
  const slides = slideCount(projects.web[index])
  const accent = tokens[useAppStore((state) => state.theme)].accent
  return (
    <group>
      <Box
        size={[3.2, 1.8, 0.04]}
        position={SCREEN}
        color={color}
        emissive={color}
        emissiveIntensity={0.25 + (slide / slides) * 0.5}
      />
      <Box size={[0.4, 0.18, 0.4]} position={PROJECTOR} color="#334155" />
      <mesh position={CONE.position} quaternion={CONE.quaternion}>
        <cylinderGeometry args={[0.05, 1.0, CONE.length, 24, 1, true]} />
        <meshBasicMaterial
          color="#fff7d6"
          transparent
          opacity={0.07}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>
      <Dots count={slides} active={slide} position={[0, 0.8, -0.1]} color={accent} />
    </group>
  )
}

/** A row of dots: the current one is bigger and coloured. */
function Dots({
  count,
  active,
  position,
  color = '#f8fafc',
}: {
  count: number
  active: number
  position: Vec3
  color?: string
}) {
  const gap = 0.16
  return (
    <group position={position}>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} position={[(i - (count - 1) / 2) * gap, 0, 0]} scale={i === active ? 1.6 : 1}>
          <sphereGeometry args={[0.03, 12, 8]} />
          <meshBasicMaterial color={i === active ? color : '#64748b'} />
        </mesh>
      ))}
    </group>
  )
}
