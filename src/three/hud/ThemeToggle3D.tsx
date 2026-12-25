import { useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import type { Group } from 'three'
import { swipeJustHappened } from '../../input/actions'
import { toggleTheme } from '../../shell/theme'
import { useAppStore } from '../../state/store'
import { Panel, TextBlock, useHudMetrics, useTokens } from '../ui3d'
import { CORNER_BUTTON, cornerButtonPosition } from './hudLayout'

const SUN = '#f2a93b'
const MOON = '#e8ecf5'
/** The coin's radius and thickness (CSS pixels). */
const COIN = 14
const DEPTH = 3
const RAYS = 8

function Sun() {
  return (
    <group position={[0, 0, 0.2]}>
      <mesh>
        <circleGeometry args={[4.6, 32]} />
        <meshBasicMaterial color={SUN} toneMapped={false} />
      </mesh>
      {Array.from({ length: RAYS }, (_, i) => {
        const angle = (i / RAYS) * Math.PI * 2
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 8.2, Math.sin(angle) * 8.2, 0]}
            rotation={[0, 0, angle + Math.PI / 2]}
          >
            <planeGeometry args={[1.6, 3]} />
            <meshBasicMaterial color={SUN} toneMapped={false} />
          </mesh>
        )
      })}
    </group>
  )
}

/** A crescent: a full moon with a disc of the coin's own colour over one side. */
function Moon({ shadow }: { shadow: string }) {
  return (
    <group position={[0, 0, 0.2]}>
      <mesh>
        <circleGeometry args={[7, 32]} />
        <meshBasicMaterial color={MOON} toneMapped={false} />
      </mesh>
      <mesh position={[3.4, 2.4, 0.1]}>
        <circleGeometry args={[6, 32]} />
        <meshBasicMaterial color={shadow} toneMapped={false} />
      </mesh>
    </group>
  )
}

/**
 * The 3D light/dark toggle in the HUD's top-right corner (plan §4.6): a coin with the sun
 * on one face and the moon on the other, showing the current theme. A click flips it and
 * blends the whole scene to the other theme. `slot` is its place in the corner row.
 */
export function ThemeToggle3D({ slot }: { slot: number }) {
  const dark = useAppStore((state) => state.theme === 'dark')
  const size = useThree((state) => state.size)
  const theme = useTokens()
  const metrics = useHudMetrics()
  const [hovered, setHovered] = useState(false)
  const [labelWidth, setLabelWidth] = useState(0)
  // Start on the right face; after that the coin turns to it (a changing prop would snap).
  const [startAngle] = useState(() => (dark ? Math.PI : 0))
  const button = useRef<Group>(null)
  const coin = useRef<Group>(null)
  useCursor(hovered)

  useFrame((_, delta) => {
    if (button.current) easing.damp3(button.current.scale, hovered ? 1.12 : 1, 0.12, delta)
    if (coin.current) {
      easing.damp(coin.current.rotation, 'y', dark ? Math.PI : 0, 0.22, delta)
      // Dip a little mid-flip, as if it were tossed.
      coin.current.scale.setScalar(1 - 0.14 * Math.abs(Math.sin(coin.current.rotation.y)))
    }
  })

  const { radius } = CORNER_BUTTON
  const label = dark ? 'Switch to light' : 'Switch to dark'
  const pad = metrics.small * 0.7
  const pillWidth = labelWidth + pad * 2
  const pillHeight = metrics.small * 2

  return (
    <group
      ref={button}
      position={cornerButtonPosition(size, slot)}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation()
        if (!swipeJustHappened()) toggleTheme()
      }}
    >
      {/* Behind the coin's whole swing, so the coin never cuts into it while it turns. */}
      <mesh position={[0, 0, -COIN - 4]}>
        <circleGeometry args={[radius, 40]} />
        <meshBasicMaterial color={theme.panel} transparent opacity={0.88} toneMapped={false} />
      </mesh>
      <group ref={coin} rotation={[0, startAngle, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[COIN, COIN, DEPTH, 40, 1, true]} />
          <meshBasicMaterial color={hovered ? theme.accent : theme.muted} toneMapped={false} />
        </mesh>
        <group position={[0, 0, DEPTH / 2]}>
          <mesh>
            <circleGeometry args={[COIN, 40]} />
            <meshBasicMaterial color={theme.bg} toneMapped={false} />
          </mesh>
          <Sun />
        </group>
        <group position={[0, 0, -DEPTH / 2]} rotation={[0, Math.PI, 0]}>
          <mesh>
            <circleGeometry args={[COIN, 40]} />
            <meshBasicMaterial color={theme.bg} toneMapped={false} />
          </mesh>
          <Moon shadow={theme.bg} />
        </group>
      </group>
      {/* What a click will do, beside the button while hovered. */}
      {hovered && (
        <group position={[-radius - 8 - pillWidth / 2, 0, 0]} visible={labelWidth > 0}>
          <Panel
            width={pillWidth}
            height={pillHeight}
            radius={pillHeight / 2}
            color={theme.panel}
            opacity={0.92}
          />
          <TextBlock
            size={metrics.small}
            font="bodyBold"
            anchorX="center"
            anchorY="middle"
            position={[0, 0, 1]}
            onSize={(width) => setLabelWidth(width)}
          >
            {label}
          </TextBlock>
        </group>
      )}
    </group>
  )
}
