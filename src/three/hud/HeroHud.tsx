import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { Group } from 'three'
import { profile } from '../../content/profile'
import { reducedMotionSignal } from '../../shell/motion'
import { useNavStore } from '../../state/nav'
import { useAppStore } from '../../state/store'
import { Chevron, TextBlock, useHudMetrics, useTokens } from '../ui3d'

/**
 * Hero (plan §3.1): the tagline and an animated scroll hint at the bottom of the screen.
 * The name and title are on the wall sign in the room.
 */
export function HeroHud() {
  const show = useNavStore((state) => state.section === 'hero' && !state.focus)
  const size = useThree((state) => state.size)
  const touch = useAppStore((state) => state.device.isCoarsePointer)
  const metrics = useHudMetrics()
  const theme = useTokens()
  const chevron = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (chevron.current && !reducedMotionSignal.get()) {
      chevron.current.position.y = Math.sin(clock.elapsedTime * 3) * 3
    }
  })

  if (!show) return null
  const bottom = -size.height / 2 + metrics.margin
  return (
    <group position={[0, bottom, 0]}>
      <group ref={chevron}>
        <group position={[0, metrics.small * 0.6, 0]}>
          <Chevron size={metrics.small} color={theme.accent} />
        </group>
      </group>
      <TextBlock
        size={metrics.small}
        font="bodyBold"
        color="muted"
        anchorX="center"
        anchorY="bottom"
        position={[0, metrics.small * 1.6, 0]}
        letterSpacing={0.08}
      >
        {touch ? 'SWIPE UP TO EXPLORE' : 'SCROLL TO EXPLORE'}
      </TextBlock>
      <TextBlock
        size={metrics.text}
        anchorX="center"
        anchorY="bottom"
        textAlign="center"
        width={Math.min(520, size.width * 0.8)}
        position={[0, metrics.small * 3.4, 0]}
      >
        {profile.tagline}
      </TextBlock>
    </group>
  )
}
