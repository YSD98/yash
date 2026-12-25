import { useThree } from '@react-three/fiber'
import { useNavStore } from '../../state/nav'
import { useAppStore } from '../../state/store'
import { TextBlock, useHudMetrics } from '../ui3d'

/** While the door intro plays: how to skip it (plan §3.0). */
export function IntroHint() {
  const intro = useNavStore((state) => state.mode === 'intro')
  const touch = useAppStore((state) => state.device.isCoarsePointer)
  const height = useThree((state) => state.size.height)
  const metrics = useHudMetrics()
  if (!intro) return null
  return (
    <TextBlock
      size={metrics.small}
      font="bodyBold"
      color="muted"
      anchorX="center"
      anchorY="bottom"
      letterSpacing={0.08}
      position={[0, -height / 2 + metrics.margin, 0]}
    >
      {touch ? 'TAP TO SKIP' : 'PRESS ANY KEY TO SKIP'}
    </TextBlock>
  )
}
