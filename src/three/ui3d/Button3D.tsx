import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { easing } from 'maath'
import type { Group } from 'three'
import { swipeJustHappened } from '../../input/actions'
import { openLink } from './links'
import { Panel } from './Panel'
import { TextBlock, type SizeListener } from './TextBlock'
import { useTokens } from './theme'

export interface Button3DProps {
  label: string
  /** Runs on click or tap. */
  onPress?: () => void
  /** Runs when the pointer moves onto it. */
  onHover?: () => void
  /** Or: a link to open in a new tab. */
  href?: string
  /** Font size; the height defaults to 2.4× this. */
  size: number
  height?: number
  /** Fixed width; by default it fits the label. */
  width?: number
  variant?: 'primary' | 'secondary'
  /** Keyboard or gamepad focus: drawn with an accent outline. */
  highlighted?: boolean
  /** An icon drawn left of the label, in a square of the label's height. */
  icon?: (color: string) => ReactNode
  /** 'center' (default) centres it on its position; 'topLeft' suits Row and Stack. */
  anchor?: 'center' | 'topLeft'
  onSize?: SizeListener
  position?: [number, number, number]
}

/**
 * A 3D button: a rounded panel with a label, which grows a little and turns accent on
 * hover. Works in the room (metres) and in the HUD (CSS pixels).
 */
export function Button3D({
  label,
  onPress,
  onHover,
  href,
  size,
  height = size * 2.4,
  width,
  variant = 'secondary',
  highlighted = false,
  icon,
  anchor = 'center',
  onSize,
  position,
}: Button3DProps) {
  const theme = useTokens()
  const inner = useRef<Group>(null)
  const [hovered, setHovered] = useState(false)
  const [labelWidth, setLabelWidth] = useState(0)
  useCursor(hovered)

  const padX = size * 1.1
  const iconBox = icon ? size * 1.3 : 0
  const iconGap = icon ? size * 0.5 : 0
  const contentWidth = iconBox + iconGap + labelWidth
  const w = width ?? contentWidth + padX * 2
  const measured = labelWidth > 0

  useEffect(() => {
    if (measured) onSize?.(w, height)
  }, [measured, w, height, onSize])

  useFrame((_, delta) => {
    if (inner.current) easing.damp3(inner.current.scale, hovered ? 1.06 : 1, 0.1, delta)
  })

  const primary = variant === 'primary'
  const active = hovered || highlighted
  const background = primary ? theme.accent : theme.panel
  const foreground = primary ? theme.bg : active ? theme.accent : theme.fg
  const left = -contentWidth / 2
  const z = size * 0.03

  return (
    <group position={position}>
      <group ref={inner} position={anchor === 'topLeft' ? [w / 2, -height / 2, 0] : [0, 0, 0]}>
        <Panel
          width={w}
          height={height}
          radius={height * 0.3}
          color={background}
          opacity={primary ? 1 : 0.92}
          borderColor={theme.accent}
          borderWidth={active ? size * 0.14 : primary ? 0 : size * 0.06}
          visible={measured}
          onPointerOver={(event) => {
            event.stopPropagation()
            setHovered(true)
            onHover?.()
          }}
          onPointerOut={() => setHovered(false)}
          onClick={(event) => {
            event.stopPropagation()
            if (swipeJustHappened()) return
            if (href) openLink(href)
            onPress?.()
          }}
        />
        {icon && measured && (
          <group position={[left + iconBox / 2, 0, z]}>{icon(foreground)}</group>
        )}
        <TextBlock
          size={size}
          font="bodyBold"
          color={foreground}
          anchorX="left"
          anchorY="middle"
          position={[left + iconBox + iconGap, 0, z]}
          onSize={(lw) => setLabelWidth(lw)}
        >
          {label}
        </TextBlock>
      </group>
    </group>
  )
}
