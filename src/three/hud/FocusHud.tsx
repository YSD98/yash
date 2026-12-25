import { useThree } from '@react-three/fiber'
import { HOLO_LABELS } from '../../config/sections'
import { experience } from '../../content/experience'
import { projects, slideCount } from '../../content/projects'
import { dispatchFromPointer } from '../../input/actions'
import { useNavStore } from '../../state/nav'
import { Button3D, TextBlock, Triangle, useHudMetrics } from '../ui3d'
import { Arrow, HudButton } from './HudButton'
import { EDGE_BUTTON_RADIUS } from './hudLayout'

/**
 * While a project space or an experience frame is focused: a "back" button and a counter
 * at the top ("AR/VR · 2 / 3 · Slide 1 / 4"), and previous / next arrows at the screen's
 * left and right edges, so the content in the middle stays clear. Phase 7 adds the 3D
 * devices (XR controllers, gamepad, remote) in the project spaces.
 */
export function FocusHud() {
  const focus = useNavStore((state) => state.focus)
  const size = useThree((state) => state.size)
  const metrics = useHudMetrics()
  if (!focus || focus.type === 'tablet') return null

  let counter: string
  let back: string
  if (focus.type === 'holo') {
    const items = projects[focus.category]
    const slides = slideCount(items[focus.index])
    counter = `${HOLO_LABELS[focus.category]}  ·  ${focus.index + 1} / ${items.length}`
    if (slides > 1) counter += `  ·  Slide ${focus.slide + 1} / ${slides}`
    back = 'Back to office'
  } else {
    counter = `Experience  ·  ${focus.index + 1} / ${experience.length}`
    back = 'Back to wall'
  }

  const top = size.height / 2 - metrics.margin
  const edgeX = size.width / 2 - metrics.margin - EDGE_BUTTON_RADIUS
  return (
    <group>
      <Button3D
        label={back}
        size={metrics.small}
        height={metrics.button * 0.85}
        anchor="topLeft"
        position={[-size.width / 2 + metrics.margin, top, 0]}
        icon={(color) => <Triangle dir="left" size={metrics.small * 0.75} color={color} />}
        onPress={() => dispatchFromPointer({ type: 'back' })}
      />
      <TextBlock
        size={metrics.small}
        font="bodyBold"
        color="muted"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.04}
        position={[0, top - (metrics.button * 0.85) / 2, 0]}
      >
        {counter.toUpperCase()}
      </TextBlock>
      <HudButton
        position={[-edgeX, 0, 0]}
        radius={EDGE_BUTTON_RADIUS}
        onPress={() => dispatchFromPointer({ type: 'prev' })}
      >
        {(color) => <Arrow dir="left" color={color} />}
      </HudButton>
      <HudButton
        position={[edgeX, 0, 0]}
        radius={EDGE_BUTTON_RADIUS}
        onPress={() => dispatchFromPointer({ type: 'next' })}
      >
        {(color) => <Arrow dir="right" color={color} />}
      </HudButton>
    </group>
  )
}
