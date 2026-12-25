import { useState } from 'react'
import { useCursor } from '@react-three/drei'
import { swipeJustHappened } from '../../../../input/actions'
import { toggleTheme } from '../../../../shell/theme'
import { HitArea } from '../../../greybox/Box'

/** Clicking this toggles day and night: the desk lamp and the light switch use it. */
export function ThemeToggleArea({
  onHover,
  ...hit
}: Parameters<typeof HitArea>[0] & { onHover: (hovered: boolean) => void }) {
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)
  return (
    <HitArea
      {...hit}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
        onHover(true)
      }}
      onPointerOut={() => {
        setHovered(false)
        onHover(false)
      }}
      onClick={(event) => {
        event.stopPropagation()
        if (!swipeJustHappened()) toggleTheme()
      }}
    />
  )
}
