import { useEffect, type ComponentProps } from 'react'
import { Text } from '@react-three/drei'
import { FrontSide, MeshBasicMaterial } from 'three'
import { fonts, UNSUPPORTED_CHARS, type FontRole } from '../../theme/fonts'
import { useTokens } from './theme'

/**
 * One shared base material for all UI text: flat colour, not tone-mapped, so the text
 * matches the theme tokens exactly. Each text derives its own copy and sets its colour.
 */
const textMaterial = new MeshBasicMaterial({
  toneMapped: false,
  side: FrontSide,
  transparent: true,
})

type TokenColor = 'fg' | 'muted' | 'accent' | 'bg'
const isToken = (color: string): color is TokenColor =>
  color === 'fg' || color === 'muted' || color === 'accent' || color === 'bg'

/** Reported by text and layout pieces once their size is known (see Stack and Row). */
export type SizeListener = (width: number, height: number) => void

type DreiTextProps = ComponentProps<typeof Text>

export interface TextBlockProps extends Omit<
  DreiTextProps,
  'font' | 'fontSize' | 'children' | 'color' | 'maxWidth' | 'onSync'
> {
  children: string
  /** Font size in the parent's units (metres in the room, CSS pixels in the HUD). */
  size: number
  font?: FontRole
  /** A token colour, or any CSS colour. Defaults to the theme's text colour. */
  color?: TokenColor | (string & {})
  /** Wrap width; leave out for a single line. */
  width?: number
  onSize?: SizeListener
}

/**
 * Crisp SDF text (drei <Text>, troika) in the bundled fonts and theme colours. Anchored at
 * its top-left corner by default, so it stacks (see Stack); pass anchorX/anchorY to change.
 */
export function TextBlock({
  children,
  size,
  font = 'body',
  color = 'fg',
  width,
  onSize,
  anchorX = 'left',
  anchorY = 'top',
  lineHeight = 1.3,
  ...props
}: TextBlockProps) {
  const theme = useTokens()
  const resolved = isToken(color) ? theme[color] : color

  useEffect(() => {
    if (import.meta.env.DEV && UNSUPPORTED_CHARS.test(children)) {
      console.warn(`TextBlock: "${children}" has characters the bundled fonts don't cover.`)
    }
  }, [children])

  return (
    <Text
      font={fonts[font]}
      fontSize={size}
      color={resolved}
      maxWidth={width}
      anchorX={anchorX}
      anchorY={anchorY}
      lineHeight={lineHeight}
      material={textMaterial}
      onSync={(mesh) => {
        const bounds = mesh.textRenderInfo?.blockBounds
        if (bounds && onSize) onSize(bounds[2] - bounds[0], bounds[3] - bounds[1])
      }}
      {...props}
    >
      {children}
    </Text>
  )
}
