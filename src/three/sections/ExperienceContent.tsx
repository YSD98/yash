import { Suspense, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import { Vector3, type Group } from 'three'
import { activeWorld } from '../../config/activeWorld'
import { experience, letterSignOff, type ExperienceEntry } from '../../content/experience'
import { FAME_KIND_LABELS, wallOfFame } from '../../content/wallOfFame'
import { useNavStore } from '../../state/nav'
import { reducedMotionSignal } from '../../shell/motion'
import { ExtrudedLogo, Letter, Stack, TextBlock } from '../ui3d'
import type { FrameSlot } from '../worlds/types'

/** The floating company logo's size (metres); it fits the gap between two frames. */
const LOGO_SIZE = 0.28

/** Turns a frame's outward normal into a rotation that makes content face out of the wall. */
const facing = (slot: FrameSlot): [number, number, number] => [
  0,
  Math.atan2(slot.normal[0], slot.normal[2]),
  0,
]

/**
 * Experience (plan §3.3): the letter inside each experience frame, the 3D logo beside the
 * focused one, and the captions in the smaller frames. The nameplates are HUD labels
 * (hud/FameLabels), so they read on every screen.
 */
export function ExperienceContent() {
  const slots = activeWorld.experienceFrames(experience.length)
  return (
    <group>
      {slots.map((slot, i) => (
        <ExperienceLetter key={experience[i].slug} slot={slot} entry={experience[i]} index={i} />
      ))}
      {activeWorld.supportingFrames.map((slot, i) => {
        const item = wallOfFame[i]
        if (!item || item.kind === 'decor') return null
        return (
          <FameCaption
            key={i}
            slot={slot}
            kind={FAME_KIND_LABELS[item.kind]}
            title={item.title}
            caption={item.caption}
          />
        )
      })}
    </group>
  )
}

function ExperienceLetter({
  slot,
  entry,
  index,
}: {
  slot: FrameSlot
  entry: ExperienceEntry
  index: number
}) {
  const [w, h] = slot.size
  const normal = new Vector3(...slot.normal)
  const position = new Vector3(...slot.position).addScaledVector(normal, 0.032)
  return (
    <group>
      <Letter
        position={position.toArray()}
        rotation={facing(slot)}
        width={w - 0.06}
        height={h - 0.06}
        content={{
          heading: entry.company,
          headingColor: entry.brandColor,
          meta: `${entry.role} · ${entry.years} · ${entry.location}`,
          body: entry.summary,
          bullets: entry.highlights,
          closing: letterSignOff.closing,
          signature: letterSignOff.signer,
        }}
      />
      {entry.logo && (
        <FloatingLogo slot={slot} src={entry.logo} index={index} color={entry.brandColor} />
      )}
    </group>
  )
}

/** The company logo, extruded, turning slowly beside its frame while that frame is focused. */
function FloatingLogo({
  slot,
  src,
  index,
  color,
}: {
  slot: FrameSlot
  src: string
  index: number
  color: string
}) {
  const group = useRef<Group>(null)
  const spin = useRef<Group>(null)
  const [w] = slot.size
  const normal = new Vector3(...slot.normal)
  // In the gap on the viewer's right of the frame, standing a little off the wall.
  const right = new Vector3(normal.z, 0, -normal.x)
  const position = new Vector3(...slot.position)
    .addScaledVector(right, w / 2 + 0.06 + LOGO_SIZE / 2 + 0.02)
    .addScaledVector(normal, 0.22)
    .add(new Vector3(0, slot.size[1] * 0.28, 0))

  useFrame(({ clock }, delta) => {
    if (!group.current || !spin.current) return
    const nav = useNavStore.getState()
    const focused = nav.focus?.type === 'frame' && nav.focus.index === index
    easing.damp3(group.current.scale, focused ? 1 : 0.001, 0.18, delta)
    group.current.visible = group.current.scale.x > 0.01
    if (!reducedMotionSignal.get())
      spin.current.rotation.y = Math.sin(clock.elapsedTime * 0.8) * 0.6
  })

  return (
    <group ref={group} position={position.toArray()} rotation={facing(slot)} scale={0.001}>
      <group ref={spin}>
        <Suspense fallback={null}>
          <ExtrudedLogo src={src} size={LOGO_SIZE} depth={0.04} fallbackColor={color} />
        </Suspense>
      </group>
    </group>
  )
}

/** The text inside a smaller frame: what it is (award, talk…), its title and a caption. */
function FameCaption({
  slot,
  kind,
  title,
  caption,
}: {
  slot: FrameSlot
  kind: string
  title: string
  caption?: string
}) {
  const [height, setHeight] = useState(0)
  const [w, h] = slot.size
  const normal = new Vector3(...slot.normal)
  const position = new Vector3(...slot.position).addScaledVector(normal, 0.035)
  const size = Math.min(w, h) * 0.11
  const common = {
    anchorX: 'center',
    textAlign: 'center',
    color: '#ffffff',
    width: w * 0.86,
  } as const
  return (
    <group position={position.toArray()} rotation={facing(slot)}>
      {/* Centred vertically in the frame once measured. */}
      <group position={[0, height / 2, 0]}>
        <Stack gap={size * 0.3} maxHeight={h * 0.9} onSize={(_, sh) => setHeight(sh)}>
          <TextBlock key="kind" size={size * 0.75} font="bodyBold" fillOpacity={0.75} {...common}>
            {kind.toUpperCase()}
          </TextBlock>
          <TextBlock key="title" size={size} font="display" lineHeight={1.15} {...common}>
            {title}
          </TextBlock>
          {caption ? (
            <TextBlock key="caption" size={size * 0.8} fillOpacity={0.8} {...common}>
              {caption}
            </TextBlock>
          ) : null}
        </Stack>
      </group>
    </group>
  )
}
