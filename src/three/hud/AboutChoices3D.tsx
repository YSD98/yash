import { useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { aboutChoices } from '../../content/about'
import { dispatch, dispatchFromPointer } from '../../input/actions'
import { useNavStore } from '../../state/nav'
import { useAppStore } from '../../state/store'
import { tokens } from '../../theme/tokens'

/**
 * Stand-in for the RPG choice list in About (plan §3.4): one bar per question at the
 * bottom of the screen. The highlighted one is in the accent colour with a "▸" marker;
 * asked ones are dimmed. Text arrives with the 3D UI kit (phase 3).
 */
export function AboutChoices3D() {
  const show = useNavStore((state) => state.section === 'about' && !state.focus)
  const size = useThree((state) => state.size)
  const handheld = useAppStore((state) => state.device.isHandheld)
  if (!show) return null

  const barHeight = handheld ? 18 : 26
  const gap = handheld ? 5 : 7
  const width = Math.min(560, size.width * 0.55)
  const bottom = -size.height / 2 + (handheld ? 14 : 28)
  return (
    <group>
      {aboutChoices.map((choice, i) => {
        const y = bottom + (aboutChoices.length - 1 - i) * (barHeight + gap) + barHeight / 2
        return <ChoiceBar key={choice.id} index={i} y={y} width={width} height={barHeight} />
      })}
    </group>
  )
}

function ChoiceBar({
  index,
  y,
  width,
  height,
}: {
  index: number
  y: number
  width: number
  height: number
}) {
  const [hovered, setHovered] = useState(false)
  const highlighted = useNavStore((state) => state.choiceIndex === index)
  const asked = useNavStore((state) => state.asked.includes(aboutChoices[index].id))
  const theme = tokens[useAppStore((state) => state.theme)]
  useCursor(hovered)

  return (
    <group position={[0, y, 0]}>
      <mesh
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
          dispatch({ type: 'highlight', index }, 'pointer')
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => {
          event.stopPropagation()
          dispatchFromPointer({ type: 'choose', index })
        }}
      >
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          color={highlighted ? theme.accent : theme.panel}
          transparent
          opacity={asked && !highlighted ? 0.45 : 0.9}
        />
      </mesh>
      {highlighted && (
        // The "▸" marker.
        <mesh position={[-width / 2 + 14, 0, 1]}>
          <circleGeometry args={[height * 0.25, 3]} />
          <meshBasicMaterial color={theme.panel} />
        </mesh>
      )}
    </group>
  )
}
