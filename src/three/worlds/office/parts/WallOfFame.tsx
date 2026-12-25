import { useEffect, useMemo, useRef, useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import type { Group } from 'three'
import { experience } from '../../../../content/experience'
import { dispatch, dispatchFromPointer } from '../../../../input/actions'
import { useNavStore } from '../../../../state/nav'
import { HitArea } from '../../../greybox/Box'
import type { FrameSlot } from '../../types'
import { officeLayout } from '../anchors'
import { Builder } from '../kit/builder'

/**
 * Experience: the large frames on the wall of fame. The wall, the smaller frames and the
 * picture lights are scenery; the letters and nameplates are section content.
 */
export function ExperienceFrames({
  frame,
  mat,
  accent,
}: {
  frame: string
  mat: string
  accent: string
}) {
  const slots = officeLayout.experienceFrames(experience.length)
  return (
    <group>
      {slots.map((slot, index) => (
        <ExperienceFrame
          key={experience[index].slug}
          slot={slot}
          index={index}
          frame={frame}
          mat={mat}
          accent={accent}
        />
      ))}
    </group>
  )
}

/** Moulding width and depth. The letter sits at +0.032 m, inside the moulding. */
const BAR = 0.06
const DEPTH = 0.07

function ExperienceFrame({
  slot,
  index,
  frame,
  mat,
  accent,
}: {
  slot: FrameSlot
  index: number
  frame: string
  mat: string
  accent: string
}) {
  const [hovered, setHovered] = useState(false)
  const highlighted = useNavStore(
    (state) => state.section === 'experience' && state.frameIndex === index,
  )
  const focused = useNavStore(
    (state) => state.focus?.type === 'frame' && state.focus.index === index,
  )
  const group = useRef<Group>(null)
  useCursor(hovered)
  const [w, h] = slot.size

  // Four bars around the opening, standing proud of the wall (the frame faces +x).
  const moulding = useMemo(() => {
    const b = new Builder<'bar'>()
    const x = 0.01
    for (const side of [-1, 1]) {
      b.rbox('bar', [DEPTH, h + BAR * 2, BAR], 0.008, {
        position: [x, 0, side * (w / 2 + BAR / 2)],
      })
      b.rbox('bar', [DEPTH, BAR, w], 0.008, { position: [x, side * (h / 2 + BAR / 2), 0] })
    }
    return b.build({}).get('bar')
  }, [w, h])
  useEffect(() => () => moulding?.dispose(), [moulding])

  useFrame((_, delta) => {
    if (group.current)
      easing.damp3(group.current.scale, hovered && !focused ? 1.04 : 1, 0.12, delta)
  })

  return (
    <group ref={group} position={slot.position}>
      <mesh geometry={moulding}>
        <meshStandardMaterial
          color={frame}
          metalness={0.45}
          roughness={0.4}
          emissive={highlighted ? accent : '#000000'}
          emissiveIntensity={highlighted ? (focused ? 0.9 : 0.5) : 0}
        />
      </mesh>
      {/* Backing behind the letter. */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.02, h, w]} />
        <meshStandardMaterial color={mat} roughness={0.9} />
      </mesh>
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
