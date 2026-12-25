import { useLayoutEffect, useRef } from 'react'
import type { Group } from 'three'
import { activeWorld } from '../../config/activeWorld'
import { profile } from '../../content/profile'
import { useNavStore } from '../../state/nav'
import { TextBlock } from '../ui3d'

/**
 * Contact (plan §3.5): what the tablet's screen shows while the avatar holds it out. Once
 * taken, the contact app appears in the HUD (hud/ContactApp), sized for the screen.
 */
export function ContactContent() {
  const show = useNavStore((state) => state.section === 'contact' && !state.focus)
  const group = useRef<Group>(null)
  const camera = activeWorld.anchors.contact.camera.position

  useLayoutEffect(() => {
    group.current?.lookAt(camera[0], camera[1], camera[2])
  })

  if (!show) return null
  return (
    <group ref={group} position={activeWorld.tablet.position}>
      <TextBlock
        size={0.034}
        font="display"
        color="#1d2330"
        anchorX="center"
        anchorY="bottom"
        position={[0, 0.002, 0.011]}
      >
        {profile.name}
      </TextBlock>
      <TextBlock
        size={0.016}
        font="bodyBold"
        color="#5f6675"
        anchorX="center"
        anchorY="top"
        position={[0, -0.006, 0.011]}
      >
        Tap to view contact
      </TextBlock>
    </group>
  )
}
