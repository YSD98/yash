import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import { DoubleSide, type Group } from 'three'
import { profile } from '../../../../content/profile'
import { useNavStore } from '../../../../state/nav'
import { TextBlock } from '../../../ui3d'
import { codeScreen, previewScreen } from '../kit/screens'
import { DESK, LAMP, MONITORS, SCREEN_SIZE } from '../props'
import type { OfficeTheme } from '../themes'
import { ThemeToggleArea } from './ThemeToggleArea'

/** The desk's live parts: monitor screens, the lamp (theme toggle) and the nameplate. */
export function DeskProps({ t, accent }: { t: OfficeTheme; accent: string }) {
  return (
    <group>
      {MONITORS.map((monitor) => (
        <MonitorScreen key={monitor.kind} {...monitor} glow={t.glow.screen} />
      ))}
      <DeskLamp t={t} accent={accent} />
      <Nameplate />
    </group>
  )
}

/** Screens redraw about 10 times a second, and only while the desk can be seen. */
const FRAME = 1 / 10

function MonitorScreen({
  position,
  rotationY,
  kind,
  glow,
}: (typeof MONITORS)[number] & { glow: number }) {
  const screen = useMemo(() => (kind === 'code' ? codeScreen() : previewScreen()), [kind])
  useEffect(() => () => screen.texture.dispose(), [screen])
  const since = useRef(FRAME)
  useFrame(({ clock }, delta) => {
    since.current += delta
    if (since.current < FRAME) return
    const { section, mode } = useNavStore.getState()
    if (section !== 'hero' && mode === 'tour') return
    since.current = 0
    screen.draw(clock.elapsedTime)
  })
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0.0155, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={SCREEN_SIZE} />
        <meshStandardMaterial
          color="#000000"
          emissive="#ffffff"
          emissiveMap={screen.texture}
          emissiveIntensity={glow}
          roughness={0.35}
        />
      </mesh>
    </group>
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
    <group ref={group} position={LAMP}>
      <mesh position={[0, 0.012, 0]}>
        <cylinderGeometry args={[0.075, 0.085, 0.024, 24]} />
        <meshStandardMaterial color="#2b2f37" roughness={0.5} />
      </mesh>
      <mesh position={[-0.04, 0.21, 0]} rotation={[0, 0, 0.22]}>
        <cylinderGeometry args={[0.009, 0.009, 0.4, 8]} />
        <meshStandardMaterial color="#2b2f37" roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh position={[-0.085, 0.405, 0]}>
        <sphereGeometry args={[0.016, 12, 8]} />
        <meshStandardMaterial color="#2b2f37" roughness={0.4} metalness={0.4} />
      </mesh>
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

/** A small brass nameplate at the front of the desk, facing the visitor. */
function Nameplate() {
  const x = DESK.x - DESK.width / 2 + 0.1
  return (
    <group position={[x, DESK.top, DESK.z + 0.68]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh position={[0, 0.012, 0]}>
        <boxGeometry args={[0.26, 0.024, 0.05]} />
        <meshStandardMaterial color="#3d2c22" roughness={0.6} />
      </mesh>
      <group position={[0, 0.045, 0.012]} rotation={[-0.35, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.24, 0.05, 0.006]} />
          <meshStandardMaterial color="#c9a25b" metalness={0.8} roughness={0.3} />
        </mesh>
        <TextBlock
          size={0.026}
          font="display"
          anchorX="center"
          anchorY="middle"
          color="#2a1d12"
          letterSpacing={0.12}
          position={[0, 0, 0.0035]}
        >
          {profile.name.toUpperCase()}
        </TextBlock>
      </group>
    </group>
  )
}
