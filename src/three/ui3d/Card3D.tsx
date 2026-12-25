import { useState, type ReactNode } from 'react'
import { Stack } from './layout'
import type { SizeListener } from './TextBlock'
import { Panel } from './Panel'
import { useTokens } from './theme'

/**
 * A panel that grows to fit its content: pass Stack items (TextBlock, Row, Spacer…) as
 * children. Centred horizontally on its position; `anchorY` picks whether the position is
 * its top or its middle.
 */
export function Card3D({
  width,
  padding,
  gap,
  maxHeight,
  color,
  opacity = 0.94,
  borderColor,
  anchorY = 'middle',
  position,
  rotation,
  onSize,
  children,
}: {
  width: number
  padding: number
  gap: number
  /** Content taller than this is scaled down to fit. */
  maxHeight?: number
  color?: string
  opacity?: number
  borderColor?: string
  anchorY?: 'top' | 'middle'
  position?: [number, number, number]
  rotation?: [number, number, number]
  /** Reports the card's full size once its content is measured. */
  onSize?: SizeListener
  children: ReactNode
}) {
  const theme = useTokens()
  const [contentHeight, setContentHeight] = useState(0)
  const height = contentHeight + padding * 2
  const top = anchorY === 'top' ? 0 : height / 2

  return (
    <group position={position} rotation={rotation}>
      <Panel
        position={[0, top - height / 2, 0]}
        width={width}
        height={height}
        radius={padding * 0.6}
        color={color ?? theme.panel}
        opacity={opacity}
        borderColor={borderColor}
        borderWidth={borderColor ? padding * 0.06 : 0}
        visible={contentHeight > 0}
      />
      <group position={[-width / 2 + padding, top - padding, padding * 0.02]}>
        <Stack
          gap={gap}
          maxHeight={maxHeight ? maxHeight - padding * 2 : undefined}
          onSize={(_, h) => {
            setContentHeight(h)
            onSize?.(width, h + padding * 2)
          }}
        >
          {children}
        </Stack>
      </group>
    </group>
  )
}
