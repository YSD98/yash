import { useState } from 'react'
import { Stack, Spacer } from './layout'
import { Panel } from './Panel'
import { TextBlock } from './TextBlock'

/** Paper and ink stay the same in both themes: a letter is a physical object. */
const PAPER = '#f7f1e3'
const INK = '#2b2620'
const FADED_INK = '#6b6257'

export interface LetterContent {
  /** The letterhead. */
  heading: string
  headingColor: string
  /** Under the letterhead: role, dates, place. */
  meta: string
  body: string
  bullets: string[]
  closing: string
  signature: string
}

/**
 * An experience letter (plan §3.3): a sheet of paper with a letterhead, a short body, the
 * highlights and a handwritten signature, all as crisp 3D text. Centred on its position.
 * If the text is too long for the sheet it is scaled down to fit.
 */
export function Letter({
  width,
  height,
  content,
  position,
  rotation,
}: {
  width: number
  height: number
  content: LetterContent
  position?: [number, number, number]
  rotation?: [number, number, number]
}) {
  const pad = width * 0.085
  const inner = width - pad * 2
  const body = width * 0.047
  const [contentHeight, setContentHeight] = useState(0)
  // Centre short letters a little lower than the very top, like a real page.
  const top = height / 2 - pad
  const z = width * 0.004

  return (
    <group position={position} rotation={rotation}>
      <Panel width={width} height={height} radius={width * 0.01} color={PAPER} lit glow={0.35} />
      <group position={[-inner / 2, top, z]} visible={contentHeight > 0}>
        <Stack
          gap={body * 0.55}
          maxHeight={height - pad * 2}
          onSize={(_, h) => setContentHeight(h)}
        >
          <TextBlock
            key="heading"
            size={width * 0.075}
            font="display"
            color={content.headingColor}
            width={inner}
          >
            {content.heading}
          </TextBlock>
          <Spacer
            key="rule"
            width={inner}
            height={body * 0.6}
            color={content.headingColor}
            thickness={body * 0.12}
          />
          <TextBlock key="meta" size={body * 0.85} font="bodyBold" color={FADED_INK} width={inner}>
            {content.meta}
          </TextBlock>
          <TextBlock
            key="body"
            size={body}
            font="serif"
            color={INK}
            width={inner}
            lineHeight={1.45}
          >
            {content.body}
          </TextBlock>
          <TextBlock
            key="bullets"
            size={body}
            font="serif"
            color={INK}
            width={inner}
            lineHeight={1.45}
          >
            {content.bullets.map((bullet) => `•  ${bullet}`).join('\n')}
          </TextBlock>
          <TextBlock key="closing" size={body} font="serif" color={INK} width={inner}>
            {content.closing}
          </TextBlock>
          <TextBlock
            key="signature"
            size={width * 0.08}
            font="hand"
            color={INK}
            width={inner}
            lineHeight={1}
          >
            {content.signature}
          </TextBlock>
        </Stack>
      </group>
    </group>
  )
}
