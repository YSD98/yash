import { useLayoutEffect, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import {
  DoubleSide,
  type BoxGeometry,
  type Group,
  type Mesh,
  type MeshStandardMaterial,
} from 'three'
import { HOLO_CATEGORIES, type HoloCategory } from '../../../config/sections'
import { experience } from '../../../content/experience'
import { dispatch, dispatchFromPointer, swipeJustHappened } from '../../../input/actions'
import { useNavStore } from '../../../state/nav'
import { toggleTheme } from '../../../shell/theme'
import { useAppStore } from '../../../state/store'
import { tokens } from '../../../theme/tokens'
import { Box, HitArea } from '../../greybox/Box'
import { rigState } from '../../rigState'
import type { FrameSlot, Vec3 } from '../types'
import { CORRIDOR, DOOR, ROOM, SOFA, COFFEE_TABLE, ARMCHAIR, officeLayout } from './anchors'
import { ITEM_COLORS } from './palette'
import { officeThemes, type OfficePalette, type OfficeTheme } from './themes'

/**
 * Phase 2 greybox of "The Office": plain boxes at the right places, so the tour, camera
 * moves, dives and focus states can be built and tested before the real office (phase 5).
 * Day and night come from themes.ts; every themed value is a plain prop, so the theme blend
 * can animate it (no theme values in `args`, and the same objects in both themes).
 */
export function OfficeGreybox() {
  const t = officeThemes[useAppStore((state) => state.theme)]
  const c = t.palette
  return (
    <group>
      <OfficeLights t={t} />
      <Shell c={c} glow={t.glow.window} />
      <Corridor c={c} />
      <Door c={c} />
      <DeskArea t={t} />
      <Lounge c={c} holoGlow={t.glow.holo} />
      <HubIcons c={c} holoGlow={t.glow.holo} />
      <WallOfFame c={c} />
      <Entrance c={c} />
      <Tablet c={c} />
      <DecorCorner c={c} />
    </group>
  )
}

function OfficeLights({ t }: { t: OfficeTheme }) {
  return (
    <>
      <hemisphereLight
        color={t.hemisphere.sky}
        groundColor={t.hemisphere.ground}
        intensity={t.hemisphere.intensity}
      />
      <directionalLight position={[2, 6, -8]} intensity={t.key.intensity} color={t.key.color} />
      {/* Ceiling lights: off by day, warm at night. */}
      {(
        [
          [3.5, 2.9, -2.5],
          [0.5, 2.9, 0],
          [-3.5, 2.9, 0],
          [3.5, 2.9, 3.2],
        ] as Vec3[]
      ).map((position) => (
        <pointLight
          key={position.join()}
          position={position}
          intensity={t.ceiling.intensity}
          color={t.ceiling.color}
        />
      ))}
      <pointLight
        position={[DOOR.x, 2.4, 7.4]}
        intensity={t.porch.intensity}
        color={t.porch.color}
      />
    </>
  )
}

/** Floor, ceiling, walls (with the door opening) and windows. */
function Shell({ c, glow }: { c: OfficePalette; glow: number }) {
  const { minX, maxX, minZ, maxZ, height: H } = ROOM
  const W = maxX - minX
  const D = maxZ - minZ
  const T = 0.1
  const gapL = DOOR.x - DOOR.width / 2
  const gapR = DOOR.x + DOOR.width / 2
  return (
    <group>
      <Box size={[W, T, D]} position={[0, -T / 2, 0]} color={c.floor} />
      <Box size={[W, T, D]} position={[0, H + T / 2, 0]} color={c.ceiling} />
      <Box size={[W, H, T]} position={[0, H / 2, minZ - T / 2]} color={c.wall} />
      <Box size={[T, H, D]} position={[minX - T / 2, H / 2, 0]} color={c.wall} />
      <Box size={[T, H, D]} position={[maxX + T / 2, H / 2, 0]} color={c.wall} />
      {/* South wall, split around the door. */}
      <Box
        size={[gapL - minX, H, T]}
        position={[(minX + gapL) / 2, H / 2, maxZ + T / 2]}
        color={c.wall}
      />
      <Box
        size={[maxX - gapR, H, T]}
        position={[(gapR + maxX) / 2, H / 2, maxZ + T / 2]}
        color={c.wall}
      />
      <Box
        size={[DOOR.width, H - DOOR.height, T]}
        position={[DOOR.x, (H + DOOR.height) / 2, maxZ + T / 2]}
        color={c.wall}
      />
      {/* Windows: the city view comes in phase 5. */}
      {[-1.6, 1.4, 4.2].map((x) => (
        <Box
          key={x}
          size={[2.3, 1.6, 0.02]}
          position={[x, 1.75, minZ + 0.01]}
          color={c.window}
          emissive={c.window}
          emissiveIntensity={glow}
        />
      ))}
    </group>
  )
}

function Corridor({ c }: { c: OfficePalette }) {
  const { minX, maxX, endZ } = CORRIDOR
  const start = ROOM.maxZ + 0.1
  const length = endZ - start
  const mid = (start + endZ) / 2
  const width = maxX - minX
  return (
    <group>
      <Box size={[width, 0.1, length]} position={[DOOR.x, -0.05, mid]} color={c.floor} />
      <Box size={[width, 0.1, length]} position={[DOOR.x, 2.75, mid]} color={c.ceiling} />
      <Box size={[0.1, 2.8, length]} position={[minX - 0.05, 1.4, mid]} color={c.wall} />
      <Box size={[0.1, 2.8, length]} position={[maxX + 0.05, 1.4, mid]} color={c.wall} />
      <Box size={[width, 2.8, 0.1]} position={[DOOR.x, 1.4, endZ + 0.05]} color={c.wall} />
    </group>
  )
}

/** The frosted glass door; it swings into the room during the intro (rigState.doorOpen). */
function Door({ c }: { c: OfficePalette }) {
  const hinge = useRef<Group>(null)
  const accent = tokens[useAppStore((state) => state.theme)].accent
  const left = DOOR.x - DOOR.width / 2
  useFrame(() => {
    if (hinge.current) hinge.current.rotation.y = rigState.doorOpen * 1.7
  })
  return (
    <group>
      <group ref={hinge} position={[left, 0, ROOM.maxZ]}>
        <Box
          size={[DOOR.width, DOOR.height, 0.05]}
          position={[DOOR.width / 2, DOOR.height / 2, 0]}
          color="#cfe6ff"
          opacity={0.55}
        />
        {/* Stand-in for the "YASH" decal. */}
        <Box size={[0.6, 0.1, 0.06]} position={[DOOR.width / 2, 1.5, 0]} color={accent} />
        <Box size={[0.04, 0.22, 0.1]} position={[DOOR.width - 0.12, 1.05, 0]} color={c.metal} />
      </group>
      {/* Door frame. */}
      <Box
        size={[0.06, DOOR.height, 0.16]}
        position={[left - 0.03, DOOR.height / 2, ROOM.maxZ]}
        color={c.metal}
      />
      <Box
        size={[0.06, DOOR.height, 0.16]}
        position={[left + DOOR.width + 0.03, DOOR.height / 2, ROOM.maxZ]}
        color={c.metal}
      />
      <Box
        size={[DOOR.width + 0.12, 0.06, 0.16]}
        position={[DOOR.x, DOOR.height + 0.03, ROOM.maxZ]}
        color={c.metal}
      />
    </group>
  )
}

/** Hero: the work desk, monitors and chair; signage and clocks on the east wall behind. */
function DeskArea({ t }: { t: OfficeTheme }) {
  const c = t.palette
  const accent = tokens[useAppStore((state) => state.theme)].accent
  const wallX = ROOM.maxX - 0.04
  return (
    <group>
      <Box size={[0.8, 0.05, 1.7]} position={[4.2, 0.75, -2.9]} color={c.wood} />
      {(
        [
          [3.86, -3.7],
          [4.54, -3.7],
          [3.86, -2.1],
          [4.54, -2.1],
        ] as [number, number][]
      ).map(([x, z]) => (
        <Box key={`${x}${z}`} size={[0.05, 0.73, 0.05]} position={[x, 0.365, z]} color={c.metal} />
      ))}
      {[-3.35, -2.45].map((z) => (
        <group key={z}>
          <Box size={[0.04, 0.36, 0.62]} position={[3.95, 1.12, z]} color="#1f232b" />
          <Box
            size={[0.005, 0.32, 0.58]}
            position={[3.973, 1.12, z]}
            color={c.screen}
            emissive={c.screen}
            emissiveIntensity={t.glow.screen}
          />
          <Box size={[0.04, 0.22, 0.06]} position={[3.95, 0.88, z]} color={c.metal} />
        </group>
      ))}
      <Box size={[0.16, 0.02, 0.45]} position={[4.45, 0.785, -2.9]} color="#2b2f37" />
      {/* Chair. */}
      <Box size={[0.5, 0.08, 0.5]} position={[4.95, 0.45, -2.9]} color={c.fabric} />
      <Box size={[0.06, 0.6, 0.48]} position={[5.22, 0.8, -2.9]} color={c.fabric} />
      <Box size={[0.06, 0.42, 0.06]} position={[4.95, 0.21, -2.9]} color={c.metal} />
      <DeskLamp t={t} accent={accent} />
      {/* The "YASH" sign is section content (sections/HeroContent). Clocks come in phase 5. */}
      <mesh position={[wallX, 2.15, -1.25]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.3, 0.3, 0.05, 40]} />
        <meshStandardMaterial color={c.paper} roughness={0.6} />
      </mesh>
      <Box size={[0.05, 0.22, 0.72]} position={[wallX, 1.66, -1.25]} color="#111318" />
      <Box
        size={[0.005, 0.15, 0.64]}
        position={[wallX - 0.03, 1.66, -1.25]}
        color={accent}
        emissive={accent}
        emissiveIntensity={t.glow.sign}
      />
    </group>
  )
}

/** Clicking this toggles day and night: the desk lamp and the light switch use it. */
function ThemeToggleArea({
  onHover,
  ...hit
}: Parameters<typeof HitArea>[0] & { onHover: (hovered: boolean) => void }) {
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)
  return (
    <HitArea
      {...hit}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
        onHover(true)
      }}
      onPointerOut={() => {
        setHovered(false)
        onHover(false)
      }}
      onClick={(event) => {
        event.stopPropagation()
        if (!swipeJustHappened()) toggleTheme()
      }}
    />
  )
}

/** The desk lamp in the hero view (plan §4.6): on at night, and a click toggles the theme. */
function DeskLamp({ t, accent }: { t: OfficeTheme; accent: string }) {
  const group = useRef<Group>(null)
  const hovered = useRef(false)
  useFrame((_, delta) => {
    if (group.current) easing.damp3(group.current.scale, hovered.current ? 1.08 : 1, 0.12, delta)
  })
  return (
    <group ref={group} position={[4.36, 0.775, -2.22]}>
      <mesh position={[0, 0.012, 0]}>
        <cylinderGeometry args={[0.075, 0.085, 0.024, 24]} />
        <meshStandardMaterial color="#2b2f37" roughness={0.5} />
      </mesh>
      <Box
        size={[0.02, 0.4, 0.02]}
        position={[-0.04, 0.21, 0]}
        rotation={[0, 0, 0.22]}
        color="#2b2f37"
      />
      {/* Shade, tipped towards the keyboard, with the bulb inside. */}
      <group position={[-0.1, 0.4, 0]} rotation={[0, 0, 0.75]}>
        <mesh>
          <cylinderGeometry args={[0.03, 0.085, 0.11, 24, 1, true]} />
          <meshStandardMaterial color={accent} roughness={0.6} side={DoubleSide} />
        </mesh>
        <mesh position={[0, -0.03, 0]}>
          <sphereGeometry args={[0.028, 16, 12]} />
          <meshStandardMaterial
            color="#fff3d6"
            emissive={t.lamp.color}
            emissiveIntensity={t.lamp.glow}
          />
        </mesh>
        <pointLight
          position={[0, -0.08, 0]}
          color={t.lamp.color}
          intensity={t.lamp.intensity}
          distance={3}
          decay={2}
        />
      </group>
      <ThemeToggleArea
        size={[0.3, 0.55, 0.3]}
        position={[-0.03, 0.26, 0]}
        onHover={(value) => (hovered.current = value)}
      />
    </group>
  )
}

/** Projects and About: sofa, coffee table with the hologram projector, visitor's armchair. */
function Lounge({ c, holoGlow }: { c: OfficePalette; holoGlow: number }) {
  const [sx, , sz] = SOFA
  const [tx, , tz] = COFFEE_TABLE
  const [ax, , az] = ARMCHAIR
  return (
    <group>
      <Box size={[3.4, 0.01, 2.8]} position={[tx, 0.005, 0.1]} color={c.fabric} opacity={0.5} />
      {/* Sofa (faces the table, +z). */}
      <Box size={[2.0, 0.42, 0.85]} position={[sx, 0.21, sz]} color={c.fabric} />
      <Box size={[2.0, 0.55, 0.2]} position={[sx, 0.69, sz - 0.33]} color={c.fabric} />
      <Box size={[0.18, 0.62, 0.85]} position={[sx - 0.91, 0.31, sz]} color={c.fabric} />
      <Box size={[0.18, 0.62, 0.85]} position={[sx + 0.91, 0.31, sz]} color={c.fabric} />
      {/* Coffee table and hologram projector puck. */}
      <Box size={[1.3, 0.06, 0.7]} position={[tx, 0.42, tz]} color={c.wood} />
      <Box size={[1.2, 0.36, 0.6]} position={[tx, 0.2, tz]} color={c.wood} opacity={0.35} />
      <mesh position={[tx, 0.47, tz]}>
        <cylinderGeometry args={[0.11, 0.13, 0.04, 32]} />
        <meshStandardMaterial
          color={c.metal}
          emissive={c.holo}
          emissiveIntensity={holoGlow * 0.3}
        />
      </mesh>
      {/* Visitor's armchair (faces the sofa, -z); the About camera sits in it. */}
      <Box size={[0.85, 0.42, 0.8]} position={[ax, 0.21, az]} color={c.fabric} />
      <Box size={[0.85, 0.55, 0.18]} position={[ax, 0.69, az + 0.33]} color={c.fabric} />
      <Box size={[0.15, 0.6, 0.8]} position={[ax - 0.43, 0.3, az]} color={c.fabric} />
      <Box size={[0.15, 0.6, 0.8]} position={[ax + 0.43, 0.3, az]} color={c.fabric} />
      {/* Plant beside the sofa. */}
      <Plant position={[-0.9, 0, -1.9]} c={c} />
    </group>
  )
}

function Plant({ position, c }: { position: Vec3; c: OfficePalette }) {
  return (
    <group position={position}>
      <Box size={[0.3, 0.35, 0.3]} position={[0, 0.175, 0]} color={c.wood} />
      <mesh position={[0, 0.7, 0]}>
        <sphereGeometry args={[0.32, 16, 12]} />
        <meshStandardMaterial color="#4f7a4a" roughness={0.9} />
      </mesh>
    </group>
  )
}

/** The three hologram category icons, shown in the projects hub. Click one to dive in. */
function HubIcons({ c, holoGlow }: { c: OfficePalette; holoGlow: number }) {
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
        <HubIcon key={category} category={category} index={index} c={c} glow={holoGlow} />
      ))}
    </group>
  )
}

function HubIcon({
  category,
  index,
  c,
  glow,
}: {
  category: HoloCategory
  index: number
  c: OfficePalette
  glow: number
}) {
  const group = useRef<Group>(null)
  const [hovered, setHovered] = useState(false)
  const highlighted = useNavStore((state) => state.hubIndex === index)
  const accent = tokens[useAppStore((state) => state.theme)].accent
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

/** Experience: the feature wall with large experience frames and smaller supporting frames. */
function WallOfFame({ c }: { c: OfficePalette }) {
  const slots = officeLayout.experienceFrames(experience.length)
  return (
    <group>
      <Box size={[0.04, 2.75, 7.4]} position={[ROOM.minX + 0.03, 1.55, 0]} color={c.feature} />
      {officeLayout.supportingFrames.map(({ position, size: [w, h] }, i) => (
        <group key={i} position={position}>
          <Box size={[0.04, h + 0.06, w + 0.06]} color={c.wood} />
          <Box
            size={[0.01, h, w]}
            position={[0.025, 0, 0]}
            color={ITEM_COLORS[i % ITEM_COLORS.length]}
          />
        </group>
      ))}
      {slots.map((slot, index) => (
        <ExperienceFrame key={experience[index].slug} slot={slot} index={index} c={c} />
      ))}
    </group>
  )
}

function ExperienceFrame({ slot, index, c }: { slot: FrameSlot; index: number; c: OfficePalette }) {
  const [hovered, setHovered] = useState(false)
  const highlighted = useNavStore(
    (state) => state.section === 'experience' && state.frameIndex === index,
  )
  const focused = useNavStore(
    (state) => state.focus?.type === 'frame' && state.focus.index === index,
  )
  const accent = tokens[useAppStore((state) => state.theme)].accent
  const group = useRef<Group>(null)
  useCursor(hovered)
  const [w, h] = slot.size

  useFrame((_, delta) => {
    if (group.current)
      easing.damp3(group.current.scale, hovered && !focused ? 1.04 : 1, 0.12, delta)
  })

  return (
    <group ref={group} position={slot.position}>
      <Box
        size={[0.05, h + 0.12, w + 0.12]}
        color={c.frame}
        emissive={highlighted ? accent : undefined}
        emissiveIntensity={focused ? 0.9 : 0.5}
      />
      {/* The letter inside and the nameplate under it are section content
          (sections/ExperienceContent). */}
      <HitArea
        size={[0.1, h + 0.12, w + 0.12]}
        position={[0.04, 0, 0]}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
          dispatch({ type: 'highlight', index }, 'pointer')
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => {
          event.stopPropagation()
          dispatchFromPointer({ type: 'focusFrame', index })
        }}
      />
    </group>
  )
}

function Entrance({ c }: { c: OfficePalette }) {
  return (
    <group>
      <Box size={[1.0, 0.01, 0.6]} position={[DOOR.x, 0.005, ROOM.maxZ - 0.5]} color={c.fabric} />
      <mesh position={[5.6, 0.9, 4.6]}>
        <cylinderGeometry args={[0.03, 0.03, 1.8, 12]} />
        <meshStandardMaterial color={c.metal} />
      </mesh>
      <Plant position={[2.7, 0, 4.6]} c={c} />
      <LightSwitch c={c} />
    </group>
  )
}

/**
 * The light switch by the door: flips with the theme, and a click toggles it. No current
 * camera view faces it (it is behind the Contact camera); phase 5 should place it in view.
 */
function LightSwitch({ c }: { c: OfficePalette }) {
  const dark = useAppStore((state) => state.theme) === 'dark'
  const rocker = useRef<Group>(null)
  const hovered = useRef(false)
  useFrame((_, delta) => {
    if (!rocker.current) return
    // Lights on (night) = rocker up.
    easing.damp(rocker.current.rotation, 'x', dark ? -0.35 : 0.35, 0.08, delta)
    easing.damp3(rocker.current.scale, hovered.current ? 1.15 : 1, 0.1, delta)
  })
  const z = ROOM.maxZ - 0.01
  return (
    <group position={[DOOR.x + 0.8, 1.3, z]}>
      <Box size={[0.08, 0.12, 0.02]} color={c.paper} />
      <group ref={rocker} position={[0, 0, -0.015]}>
        <Box size={[0.03, 0.055, 0.014]} color={c.paper} />
      </group>
      <ThemeToggleArea size={[0.16, 0.2, 0.08]} onHover={(value) => (hovered.current = value)} />
    </group>
  )
}

/** Contact: the tablet the avatar holds out. Click it to take it (focus "tablet"). */
function Tablet({ c }: { c: OfficePalette }) {
  const section = useNavStore((state) => state.section)
  const taken = useNavStore((state) => state.focus?.type === 'tablet')
  const accent = tokens[useAppStore((state) => state.theme)].accent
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
      <Box size={[0.28, 0.2, 0.014]} color="#16181d" />
      <mesh ref={screen} position={[0, 0, 0.008]}>
        <boxGeometry args={[0.25, 0.17, 0.002]} />
        <meshStandardMaterial color={c.paper} emissive={accent} emissiveIntensity={0.5} />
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

function DecorCorner({ c }: { c: OfficePalette }) {
  return (
    <group>
      <Box size={[1.6, 2.0, 0.4]} position={[-4.6, 1.0, -4.75]} color={c.wood} />
      {[0.45, 0.95, 1.45].map((y, row) =>
        [-5.15, -4.8, -4.45, -4.1].map((x, i) => (
          <Box
            key={`${x}${y}`}
            size={[0.22, 0.32, 0.3]}
            position={[x, y + 0.17, -4.68]}
            color={ITEM_COLORS[(i + row * 2) % ITEM_COLORS.length]}
          />
        )),
      )}
      <Box size={[0.5, 1.0, 0.6]} position={[-2.9, 0.5, -4.65]} color={c.metal} />
      <Plant position={[-5.5, 0, -3.6]} c={c} />
    </group>
  )
}
