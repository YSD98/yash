import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import type { Group } from 'three'
import { contact } from '../../content/contact'
import { profile } from '../../content/profile'
import { dispatch, dispatchFromPointer } from '../../input/actions'
import { setTabletButtons, type TabletButton } from '../../input/tabletButtons'
import { reducedMotionSignal } from '../../shell/motion'
import { RESUME_URL, resumeAvailable } from '../../shell/unsupported'
import { useNavStore } from '../../state/nav'
import {
  Button3D,
  Card3D,
  Row,
  TextBlock,
  openLink,
  useHudMetrics,
  useTokens,
  type SizeListener,
} from '../ui3d'
import { Cross, HudButton } from './HudButton'

/**
 * Contact (plan §3.5): the tablet's "contact app", once the visitor has taken the tablet.
 * It is drawn in the HUD, filling most of the screen, so it reads on every device: name,
 * title, availability, link buttons, the resume (once published) and "Back to start".
 * The buttons also work with the arrow keys / D-pad and Enter / A (see input/tabletButtons).
 * Phase 8 adds the handover animation, the vCard, the QR code and the photo.
 */
export function ContactApp() {
  const open = useNavStore((state) => state.focus?.type === 'tablet')
  return open ? <TabletScreen /> : null
}

function TabletScreen() {
  const size = useThree((state) => state.size)
  const metrics = useHudMetrics()
  const theme = useTokens()
  const tabletIndex = useNavStore((state) => state.tabletIndex)
  const group = useRef<Group>(null)
  const [hasResume, setHasResume] = useState(false)
  const [cardHeight, setCardHeight] = useState(0)

  useEffect(() => {
    let cancelled = false
    resumeAvailable().then((ok) => {
      if (!cancelled) setHasResume(ok)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const buttons = useMemo<TabletButton[]>(
    () => [
      ...contact.links.map((link) => ({ id: link.id, label: link.label, href: link.url })),
      ...(hasResume ? [{ id: 'resume', label: 'Download resume', href: RESUME_URL }] : []),
      { id: 'restart', label: 'Back to start', goto: 'hero' as const },
    ],
    [hasResume],
  )
  useEffect(() => {
    setTabletButtons(buttons)
    return () => setTabletButtons([])
  }, [buttons])

  // Slides up into place when opened.
  useFrame((_, delta) => {
    if (!group.current) return
    if (reducedMotionSignal.get()) group.current.position.y = 0
    else easing.damp(group.current.position, 'y', 0, 0.12, delta)
  })

  const width = Math.min(520, size.width * 0.86)
  const pad = metrics.text * 1.4
  const inner = width - pad * 2
  const press = (button: TabletButton) => {
    if (button.href) openLink(button.href)
    else if (button.goto) dispatchFromPointer({ type: 'goto', section: button.goto })
  }

  return (
    <group>
      {/* The room behind dims; tapping it hands the tablet back. */}
      <mesh
        position={[0, 0, -20]}
        onClick={(event) => {
          event.stopPropagation()
          dispatchFromPointer({ type: 'back' })
        }}
      >
        <planeGeometry args={[size.width + 4, size.height + 4]} />
        <meshBasicMaterial
          color={theme.bg}
          transparent
          opacity={0.55}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
      {/* Clicks on the tablet itself never reach the backdrop behind it. */}
      <group ref={group} position={[0, -40, 0]} onClick={(event) => event.stopPropagation()}>
        <Card3D
          width={width}
          padding={pad}
          gap={metrics.text * 0.8}
          maxHeight={size.height - metrics.margin * 2}
          borderColor={theme.accent}
          opacity={0.97}
          onSize={(_, h) => setCardHeight(h)}
        >
          <Header key="header" width={inner} />
          <TextBlock
            key="availability"
            size={metrics.small}
            font="bodyBold"
            color="accent"
            width={inner}
          >
            {profile.availability}
          </TextBlock>
          <Row key="buttons" gap={metrics.text * 0.6} maxWidth={inner}>
            {buttons.map((button, i) => (
              <Button3D
                key={button.id}
                label={button.label}
                size={metrics.text}
                height={metrics.button}
                variant={button.id === 'email' ? 'primary' : 'secondary'}
                highlighted={tabletIndex === i}
                anchor="topLeft"
                onHover={() => dispatch({ type: 'highlight', index: i }, 'pointer')}
                onPress={() => press(button)}
              />
            ))}
          </Row>
          {contact.credits.length ? (
            <TextBlock key="credits" size={metrics.small * 0.9} color="muted" width={inner}>
              {`Credits: ${contact.credits.join(' · ')}`}
            </TextBlock>
          ) : null}
        </Card3D>
        {cardHeight > 0 && (
          <HudButton
            position={[width / 2 - pad * 0.2, cardHeight / 2 - pad * 0.2, 2]}
            radius={16}
            onPress={() => dispatchFromPointer({ type: 'back' })}
          >
            {(color) => <Cross color={color} size={12} />}
          </HudButton>
        )}
      </group>
    </group>
  )
}

/** A round initial (the photo comes later), the name and the title. */
function Header({ width, onSize }: { width: number; onSize?: SizeListener }) {
  const metrics = useHudMetrics()
  const theme = useTokens()
  const avatar = metrics.title * 2.6
  const textX = avatar + metrics.text
  useEffect(() => {
    onSize?.(width, avatar)
  }, [width, avatar, onSize])
  return (
    <group>
      <mesh position={[avatar / 2, -avatar / 2, 0]}>
        <circleGeometry args={[avatar / 2, 48]} />
        <meshBasicMaterial color={theme.accent} toneMapped={false} />
      </mesh>
      <TextBlock
        size={avatar * 0.5}
        font="display"
        color="bg"
        anchorX="center"
        anchorY="middle"
        position={[avatar / 2, -avatar / 2, 1]}
      >
        {profile.name.slice(0, 1).toUpperCase()}
      </TextBlock>
      <TextBlock
        size={metrics.title}
        font="display"
        anchorY="bottom"
        position={[textX, -avatar / 2 + 2, 1]}
        width={width - textX}
      >
        {profile.name}
      </TextBlock>
      <TextBlock
        size={metrics.text}
        color="muted"
        anchorY="top"
        position={[textX, -avatar / 2 - 2, 1]}
        width={width - textX}
      >
        {profile.title}
      </TextBlock>
    </group>
  )
}
