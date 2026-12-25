import { useState } from 'react'
import { useCursor } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { activeWorld } from '../../config/activeWorld'
import { HOLO_CATEGORIES, HOLO_LABELS } from '../../config/sections'
import { experience } from '../../content/experience'
import { projects } from '../../content/projects'
import { dispatch, dispatchFromPointer, type Action } from '../../input/actions'
import { useNavStore } from '../../state/nav'
import { useAppStore } from '../../state/store'
import { Panel, ScreenAnchor, TextBlock, useHudMetrics, useTokens } from '../ui3d'

/**
 * Labels pinned to things in the room, drawn in the HUD so they stay readable on every
 * screen (plan §6.4): the hologram categories in the projects hub and the nameplates of
 * the experience frames. Hover highlights, click or tap opens, like the objects themselves.
 */
export function SceneLabels() {
  const section = useNavStore((state) => (state.focus ? null : state.section))
  // Labels wait until the camera has arrived: mid-move they bunch up beside their objects.
  const moving = useNavStore((state) => state.busy)
  if (moving && (section === 'projects' || section === 'experience')) return null
  if (section === 'projects') return <HubLabels />
  if (section === 'experience') return <FameLabels />
  if (section === 'contact') return <ContactHint />
  return null
}

/** Contact: the tablet's own screen is small, so the HUD says what to do with it. */
function ContactHint() {
  const touch = useAppStore((state) => state.device.isCoarsePointer)
  const size = useThree((state) => state.size)
  const metrics = useHudMetrics()
  return (
    <TextBlock
      size={metrics.small}
      font="bodyBold"
      color="muted"
      anchorX="center"
      anchorY="bottom"
      letterSpacing={0.06}
      position={[0, -size.height / 2 + metrics.margin, 0]}
    >
      {touch ? 'TAP THE TABLET FOR CONTACT DETAILS' : 'CLICK THE TABLET FOR CONTACT DETAILS'}
    </TextBlock>
  )
}

function HubLabels() {
  const hubIndex = useNavStore((state) => state.hubIndex)
  const touch = useAppStore((state) => state.device.isCoarsePointer)
  const size = useThree((state) => state.size)
  const metrics = useHudMetrics()
  return (
    <group>
      {HOLO_CATEGORIES.map((category, index) => {
        const [x, y, z] = activeWorld.hubIcons[category]
        const count = projects[category].length
        return (
          <ScreenAnchor key={category} at={[x, y - 0.24, z]} offset={[0, -6]}>
            <Label
              title={HOLO_LABELS[category]}
              detail={`${count} ${count === 1 ? 'project' : 'projects'}`}
              highlighted={hubIndex === index}
              onHover={{ type: 'highlight', index }}
              onPress={{ type: 'dive', category }}
            />
          </ScreenAnchor>
        )
      })}
      <TextBlock
        size={metrics.small}
        font="bodyBold"
        color="muted"
        anchorX="center"
        anchorY="bottom"
        letterSpacing={0.06}
        position={[0, -size.height / 2 + metrics.margin, 0]}
      >
        {touch ? 'TAP A CATEGORY TO DIVE IN' : 'PICK A CATEGORY TO DIVE IN'}
      </TextBlock>
    </group>
  )
}

function FameLabels() {
  const frameIndex = useNavStore((state) => state.frameIndex)
  const slots = activeWorld.experienceFrames(experience.length)
  return (
    <group>
      {slots.map((slot, index) => {
        const entry = experience[index]
        const [x, y, z] = slot.position
        return (
          <ScreenAnchor key={entry.slug} at={[x, y - slot.size[1] / 2 - 0.1, z]} offset={[0, -4]}>
            <Label
              title={entry.company}
              detail={`${entry.role}\n${entry.years}`}
              highlighted={frameIndex === index}
              onHover={{ type: 'highlight', index }}
              onPress={{ type: 'focusFrame', index }}
            />
          </ScreenAnchor>
        )
      })}
    </group>
  )
}

/**
 * A label card hanging below its anchor point: a title over one or more detail lines.
 * On phones the objects sit close together on screen, so labels are compact: the title
 * only, with the detail shown on the selected (or hovered) label, drawn above its neighbours.
 */
function Label({
  title,
  detail,
  highlighted,
  onHover,
  onPress,
}: {
  title: string
  detail: string
  highlighted: boolean
  onHover: Action
  onPress: Action
}) {
  const metrics = useHudMetrics()
  const theme = useTokens()
  const compact = useAppStore((state) => state.device.deviceClass === 'handheld')
  const [hovered, setHovered] = useState(false)
  // Measured [title width, detail width, detail height].
  const [sizes, setSizes] = useState<[number, number, number]>([0, 0, 0])
  useCursor(hovered)
  const active = highlighted || hovered
  const showDetail = !compact || active
  const pad = metrics.small * (compact ? 0.55 : 0.8)
  const width = (showDetail ? Math.max(sizes[0], sizes[1]) : sizes[0]) + pad * 2
  const detailHeight = showDetail ? sizes[2] || metrics.small * 1.3 : 0
  const height = metrics.text * 1.3 + detailHeight + pad * (showDetail ? 1.4 : 1.1)
  return (
    <group visible={sizes[0] > 0} position={[0, 0, compact && active ? 5 : 0]}>
      <Panel
        position={[0, -height / 2, 0]}
        width={width}
        height={height}
        radius={metrics.small * 0.6}
        color={theme.panel}
        opacity={compact && active ? 1 : 0.9}
        borderColor={theme.accent}
        borderWidth={active ? 2 : 0}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
          dispatch(onHover, 'pointer')
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => {
          event.stopPropagation()
          dispatchFromPointer(onPress)
        }}
      />
      <TextBlock
        size={metrics.text}
        font="bodyBold"
        color={active ? 'accent' : 'fg'}
        anchorX="center"
        position={[0, -pad * 0.7, 1]}
        onSize={(w) => setSizes((old) => (old[0] === w ? old : [w, old[1], old[2]]))}
      >
        {title}
      </TextBlock>
      <TextBlock
        size={metrics.small}
        color="muted"
        anchorX="center"
        textAlign="center"
        position={[0, -pad * 0.7 - metrics.text * 1.3, 1]}
        visible={showDetail}
        onSize={(w, h) => setSizes((old) => (old[1] === w && old[2] === h ? old : [old[0], w, h]))}
      >
        {detail}
      </TextBlock>
    </group>
  )
}
