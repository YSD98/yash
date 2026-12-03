import { useThree } from '@react-three/fiber'
import { dispatchFromPointer } from '../../input/actions'
import { useNavStore } from '../../state/nav'
import { Arrow, Cross, HudButton } from './HudButton'

/**
 * Previous / back / next buttons at the bottom of the screen while something is focused
 * (a project space, an experience frame, the tablet). Phase 7 replaces them in the project
 * spaces with the 3D devices (XR controllers, gamepad, remote).
 */
export function FocusControls3D() {
  const focusType = useNavStore((state) => state.focus?.type ?? null)
  const height = useThree((state) => state.size.height)
  if (!focusType) return null
  const y = -height / 2 + 40
  const stepping = focusType !== 'tablet'
  return (
    <group position={[0, y, 0]}>
      {stepping && (
        <HudButton position={[-56, 0, 0]} onPress={() => dispatchFromPointer({ type: 'prev' })}>
          {(color) => <Arrow dir="left" color={color} />}
        </HudButton>
      )}
      <HudButton
        position={[0, 0, 0]}
        radius={22}
        onPress={() => dispatchFromPointer({ type: 'back' })}
      >
        {(color) => <Cross color={color} />}
      </HudButton>
      {stepping && (
        <HudButton position={[56, 0, 0]} onPress={() => dispatchFromPointer({ type: 'next' })}>
          {(color) => <Arrow dir="right" color={color} />}
        </HudButton>
      )}
    </group>
  )
}
