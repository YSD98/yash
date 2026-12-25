import { useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import type { Group } from 'three'
import { toggleFullscreen } from '../../shell/fullscreen'
import { useAppStore } from '../../state/store'
import { tokens } from '../../theme/tokens'
import { CORNER_BUTTON, cornerButtonPosition } from './hudLayout'

const RADIUS = CORNER_BUTTON.radius
const BAR = 2.6
const ARM = 7

/** One L-shaped corner of the icon. (sx, sy) picks the corner; inward flips it for "collapse". */
function Corner({
  sx,
  sy,
  inward,
  color,
}: {
  sx: number
  sy: number
  inward: boolean
  color: string
}) {
  const at = inward ? 3.2 : 8 // where the corner of the L sits
  const dir = inward ? 1 : -1 // arms point outwards for "collapse", towards the centre for "expand"
  const offset = dir * (ARM / 2 - BAR / 2)
  return (
    <group position={[sx * at, sy * at, 1]}>
      <mesh position={[sx * offset, 0, 0]} scale={[ARM, BAR, 1]}>
        <planeGeometry />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, sy * offset, 0]} scale={[BAR, ARM, 1]}>
        <planeGeometry />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  )
}

/**
 * The 3D full-screen toggle in the HUD's top-right corner (plan §4.5.1). Only rendered on
 * handhelds whose browser supports full screen (or with ?debug). Sizes are in CSS pixels,
 * because the HUD uses an orthographic camera matching the canvas size.
 */
export function FullscreenButton3D() {
  const group = useRef<Group>(null)
  const [hovered, setHovered] = useState(false)
  const size = useThree((state) => state.size)
  const isFullscreen = useAppStore((state) => state.isFullscreen)
  const theme = useAppStore((state) => state.theme)
  useCursor(hovered)

  useFrame((_, delta) => {
    if (!group.current) return
    easing.damp3(group.current.scale, hovered ? 1.12 : 1, 0.12, delta)
  })

  const background = tokens[theme].panel
  const iconColor = hovered ? tokens[theme].accent : tokens[theme].fg

  return (
    <group
      ref={group}
      position={cornerButtonPosition(size, 0)}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation()
        toggleFullscreen()
      }}
    >
      <mesh>
        <circleGeometry args={[RADIUS, 40]} />
        <meshBasicMaterial color={background} transparent opacity={0.88} />
      </mesh>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sy) => (
          <Corner key={`${sx}${sy}`} sx={sx} sy={sy} inward={isFullscreen} color={iconColor} />
        )),
      )}
    </group>
  )
}
