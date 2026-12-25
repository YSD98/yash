import { useEffect, useState } from 'react'
import { Panel } from './Panel'
import { TextBlock, type SizeListener } from './TextBlock'
import { useTokens } from './theme'

/**
 * A small pill label (tech tags, categories). Sized from its text; draws from its top-left
 * corner, so it fits in a Row.
 */
export function Tag({
  label,
  size,
  color,
  textColor,
  onSize,
}: {
  label: string
  /** Font size; the pill's height follows from it. */
  size: number
  /** Pill colour; defaults to a faint accent. */
  color?: string
  textColor?: string
  onSize?: SizeListener
}) {
  const theme = useTokens()
  const [textWidth, setTextWidth] = useState(0)
  const padX = size * 0.7
  const height = size * 1.75
  const width = textWidth + padX * 2

  useEffect(() => {
    if (textWidth > 0) onSize?.(width, height)
  }, [textWidth, width, height, onSize])

  // The pill is see-through, like the card under it. Draw both pill and text after the card
  // (a group's renderOrder orders what is inside it), or on an angled card the farther
  // pills would be sorted behind the card and vanish.
  return (
    <group renderOrder={1}>
      <Panel
        renderOrder={1}
        position={[width / 2, -height / 2, 0]}
        width={width}
        height={height}
        radius={height / 2}
        color={color ?? theme.accent}
        opacity={color ? 1 : 0.18}
        visible={textWidth > 0}
      />
      <TextBlock
        size={size}
        font="bodyBold"
        color={textColor ?? (color ? theme.bg : 'fg')}
        anchorX="left"
        anchorY="middle"
        position={[padX, -height / 2, size * 0.02]}
        onSize={(w) => setTextWidth(w)}
      >
        {label}
      </TextBlock>
    </group>
  )
}
