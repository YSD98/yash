import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useState,
  type Key,
  type ReactElement,
  type ReactNode,
} from 'react'
import type { SizeListener } from './TextBlock'

/** A piece that reports its size and draws with its top-left corner at its origin. */
interface Sizable {
  onSize?: SizeListener
}

type Sizes = Record<string, [number, number]>

/** Keeps the latest reported size per child key; returns a listener factory. */
function useChildSizes() {
  const [sizes, setSizes] = useState<Sizes>({})
  const listen =
    (key: Key | null): SizeListener =>
    (width, height) =>
      setSizes((previous) => {
        const k = String(key)
        const old = previous[k]
        if (old && Math.abs(old[0] - width) < 1e-6 && Math.abs(old[1] - height) < 1e-6) {
          return previous
        }
        return { ...previous, [k]: [width, height] }
      })
  return { sizes, listen }
}

const sizableChildren = (children: ReactNode) =>
  Children.toArray(children).filter(isValidElement) as ReactElement<Sizable>[]

/**
 * Lays its children out top to bottom, using the sizes they report (text measures itself
 * once its font has loaded). Every child must draw from its top-left corner and accept
 * `onSize`. Hidden until every child is measured, so nothing jumps.
 * With maxHeight, content that is too tall is scaled down to fit.
 */
export function Stack({
  children,
  gap = 0,
  maxHeight,
  onSize,
}: {
  children: ReactNode
  gap?: number
  maxHeight?: number
  onSize?: SizeListener
}) {
  const items = sizableChildren(children)
  const { sizes, listen } = useChildSizes()

  const ready = items.every((item) => sizes[String(item.key)])
  const heights = items.map((item) => sizes[String(item.key)]?.[1] ?? 0)
  const tops = heights.map((_, i) => heights.slice(0, i).reduce((sum, h) => sum + h + gap, 0))
  const height = heights.reduce((sum, h) => sum + h, 0) + Math.max(0, items.length - 1) * gap
  const width = Math.max(0, ...items.map((item) => sizes[String(item.key)]?.[0] ?? 0))
  const placed = items.map((item, i) => (
    <group key={String(item.key)} position={[0, -tops[i], 0]}>
      {cloneElement(item, { onSize: listen(item.key) })}
    </group>
  ))
  const scale = maxHeight && height > maxHeight ? maxHeight / height : 1

  useEffect(() => {
    if (ready && onSize) onSize(width * scale, height * scale)
  }, [ready, width, height, scale, onSize])

  return (
    <group scale={scale} visible={ready}>
      {placed}
    </group>
  )
}

/**
 * Lays its children out left to right, wrapping at maxWidth (tags, buttons). Children
 * report their size and draw from their top-left corner, like in a Stack.
 */
export function Row({
  children,
  gap = 0,
  maxWidth = Infinity,
  align = 'left',
  onSize,
}: {
  children: ReactNode
  gap?: number
  maxWidth?: number
  /** 'center' centres each line on x = 0 (the Row's origin is then the top centre). */
  align?: 'left' | 'center'
  onSize?: SizeListener
}) {
  const items = sizableChildren(children)
  const { sizes, listen } = useChildSizes()

  const ready = items.every((item) => sizes[String(item.key)])

  // Break into lines.
  const lines: { item: ReactElement<Sizable>; width: number; height: number }[][] = [[]]
  let lineWidth = 0
  for (const item of items) {
    const [w, h] = sizes[String(item.key)] ?? [0, 0]
    const line = lines[lines.length - 1]
    if (line.length && lineWidth + gap + w > maxWidth) {
      lines.push([])
      lineWidth = 0
    }
    lines[lines.length - 1].push({ item, width: w, height: h })
    lineWidth += (lines[lines.length - 1].length > 1 ? gap : 0) + w
  }

  let y = 0
  let width = 0
  const placed: ReactNode[] = []
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li]
    const total = line.reduce((sum, entry, i) => sum + entry.width + (i ? gap : 0), 0)
    const lineHeight = Math.max(0, ...line.map((entry) => entry.height))
    width = Math.max(width, total)
    let x = align === 'center' ? -total / 2 : 0
    for (const { item, width: w } of line) {
      placed.push(
        <group key={String(item.key)} position={[x, -y, 0]}>
          {cloneElement(item, { onSize: listen(item.key) })}
        </group>,
      )
      x += w + gap
    }
    y += lineHeight + (li < lines.length - 1 ? gap : 0)
  }
  const height = y

  useEffect(() => {
    if (ready && onSize) onSize(width, height)
  }, [ready, width, height, onSize])

  return <group visible={ready}>{placed}</group>
}

/** A fixed-size gap or rule inside a Stack. */
export function Spacer({
  width = 0,
  height,
  color,
  thickness,
  onSize,
}: {
  width?: number
  height: number
  /** Draws a horizontal line of this colour in the middle of the gap. */
  color?: string
  thickness?: number
  onSize?: SizeListener
}) {
  useEffect(() => {
    onSize?.(width, height)
  }, [width, height, onSize])
  if (!color) return null
  const t = thickness ?? height * 0.2
  return (
    <mesh position={[width / 2, -height / 2, 0]}>
      <planeGeometry args={[width, t]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  )
}
