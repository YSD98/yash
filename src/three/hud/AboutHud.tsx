import { useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { activeWorld } from '../../config/activeWorld'
import { profile } from '../../content/profile'
import { aboutChoices, aboutGreeting, skillGroups } from '../../content/about'
import { dispatch, dispatchFromPointer } from '../../input/actions'
import { useNavStore } from '../../state/nav'
import {
  Card3D,
  Check,
  Panel,
  ScreenAnchor,
  TextBlock,
  Triangle,
  useHudMetrics,
  useTokens,
} from '../ui3d'
import { choiceListGeometry } from './hudLayout'

/**
 * About (plan §3.4): the avatar's speech callout beside its head, and the RPG-style
 * choice list at the bottom. Both are in the HUD so they read on every screen. Phase 8
 * adds the typewriter, paging, follow-ups and emotes.
 */
export function AboutHud() {
  const show = useNavStore((state) => state.section === 'about' && !state.focus)
  if (!show) return null
  return (
    <>
      <SpeechCallout />
      <ChoiceList />
    </>
  )
}

function SpeechCallout() {
  const answerId = useNavStore((state) => state.answer)
  const size = useThree((state) => state.size)
  const metrics = useHudMetrics()
  const theme = useTokens()
  const [cardHeight, setCardHeight] = useState(0)
  const answer = aboutChoices.find((choice) => choice.id === answerId)
  const width = Math.min(400, size.width * 0.42)
  const list = choiceListGeometry(metrics, aboutChoices.length, size)
  const text = answer ? answer.answerPages.join(' ') : aboutGreeting
  const tail = metrics.text * 0.9
  const at = activeWorld.anchors.about.content.position
  // Keep the callout on screen, clear of the choice list below it.
  const listTop = list.top + size.height / 2 // distance from the bottom edge
  const room = size.height - listTop - metrics.margin * 2
  const half = Math.min(cardHeight, room) / 2
  const bounds = {
    left: metrics.margin,
    right: width + tail * 1.6 + metrics.margin,
    bottom: listTop + metrics.margin + half - tail,
    top: metrics.margin + half + tail,
  }

  return (
    <ScreenAnchor at={at} bounds={bounds}>
      {/* The callout sits up and to the right of the anchor; the tail points back to it. */}
      <group position={[tail * 0.6, tail, 0]}>
        <mesh position={[tail * 0.5, tail * 0.1, -0.5]} rotation={[0, 0, Math.PI * 0.82]}>
          <circleGeometry args={[tail, 3]} />
          <meshBasicMaterial color={theme.panel} toneMapped={false} transparent opacity={0.95} />
        </mesh>
        <Card3D
          position={[width / 2, 0, 0]}
          width={width}
          padding={metrics.text}
          gap={metrics.text * 0.5}
          maxHeight={Math.max(120, room)}
          anchorY="middle"
          opacity={0.95}
          onSize={(_, h) => setCardHeight(h)}
        >
          <TextBlock
            key="name"
            size={metrics.small}
            font="bodyBold"
            color="accent"
            letterSpacing={0.06}
          >
            {profile.name.toUpperCase()}
          </TextBlock>
          <TextBlock
            key="text"
            size={metrics.text}
            width={width - metrics.text * 2}
            lineHeight={1.4}
          >
            {text}
          </TextBlock>
          {answer?.showSkills ? (
            <TextBlock
              key="skills"
              size={metrics.small}
              color="muted"
              width={width - metrics.text * 2}
              lineHeight={1.45}
            >
              {skillGroups.map(([group, skills]) => `${group}: ${skills.join(', ')}`).join('\n')}
            </TextBlock>
          ) : null}
        </Card3D>
      </group>
    </ScreenAnchor>
  )
}

function ChoiceList() {
  const size = useThree((state) => state.size)
  const metrics = useHudMetrics()
  const list = choiceListGeometry(metrics, aboutChoices.length, size)
  return (
    <group>
      {aboutChoices.map((choice, i) => {
        const y =
          list.bottom +
          (aboutChoices.length - 1 - i) * (list.barHeight + list.gap) +
          list.barHeight / 2
        return (
          <ChoiceBar
            key={choice.id}
            index={i}
            label={`${i + 1}.  ${choice.question}`}
            y={y}
            width={list.width}
            height={list.barHeight}
          />
        )
      })}
    </group>
  )
}

function ChoiceBar({
  index,
  label,
  y,
  width,
  height,
}: {
  index: number
  label: string
  y: number
  width: number
  height: number
}) {
  const [hovered, setHovered] = useState(false)
  const highlighted = useNavStore((state) => state.choiceIndex === index)
  const asked = useNavStore((state) => state.asked.includes(aboutChoices[index].id))
  const metrics = useHudMetrics()
  const theme = useTokens()
  useCursor(hovered)
  const pad = metrics.text * 1.6
  const textColor = highlighted ? theme.bg : asked ? theme.muted : theme.fg

  return (
    <group position={[0, y, 0]}>
      <Panel
        width={width}
        height={height}
        radius={height * 0.25}
        color={highlighted ? theme.accent : theme.panel}
        opacity={highlighted ? 1 : 0.9}
        borderColor={theme.accent}
        borderWidth={hovered && !highlighted ? 1.5 : 0}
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
      />
      {highlighted && (
        // The RPG "▸" marker.
        <group position={[-width / 2 + pad / 2, 0, 1]}>
          <Triangle size={metrics.text * 0.6} color={theme.bg} />
        </group>
      )}
      <TextBlock
        size={metrics.text}
        font={highlighted ? 'bodyBold' : 'body'}
        color={textColor}
        anchorY="middle"
        position={[-width / 2 + pad, 0, 1]}
        whiteSpace="nowrap"
      >
        {label}
      </TextBlock>
      {asked && (
        // Already asked: a tick (it can still be asked again).
        <group position={[width / 2 - pad * 0.6, 0, 1]}>
          <Check size={metrics.text * 0.8} color={highlighted ? theme.bg : theme.accent} />
        </group>
      )}
    </group>
  )
}
