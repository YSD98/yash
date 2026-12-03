import { useEffect, useState } from 'react'
import { dispatch, onAction } from '../input/actions'
import { snapshotToHash } from '../input/hash'
import { toLocalPoint } from '../shell/device'
import { useNavStore } from '../state/nav'
import { useAppStore } from '../state/store'

/** Shown with ?debug: live device, rotation, quality and navigation state for testing. */
export function DebugOverlay() {
  const { device, isFullscreen, quality, theme, entered } = useAppStore()
  const nav = useNavStore()
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null)
  const [lastAction, setLastAction] = useState('-')

  useEffect(() => {
    const onMove = (event: PointerEvent) => setPointer(toLocalPoint(event.clientX, event.clientY))
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onMove)
    const stopListening = onAction((action, source, accepted) => {
      if (action.type === 'highlight') return
      const detail =
        'dir' in action ? ` ${action.dir}` : 'index' in action ? ` ${action.index}` : ''
      setLastAction(`${action.type}${detail} (${source})${accepted ? '' : ' ignored'}`)
    })
    // Test hook for the headless browser checks (only with ?debug).
    ;(window as unknown as Record<string, unknown>).__office = { nav: useNavStore, dispatch }
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      stopListening()
    }
  }, [])

  return (
    <pre className="debug-overlay">
      {[
        `device   ${device.deviceClass}${device.isCoarsePointer ? ' (touch)' : ''}`,
        `size     ${device.width} × ${device.height}`,
        `rotated  ${device.rotated}`,
        `fullscr  ${isFullscreen}`,
        `quality  ${quality}`,
        `theme    ${theme}`,
        `entered  ${entered}`,
        `pointer  ${pointer ? `${Math.round(pointer.x)}, ${Math.round(pointer.y)}` : '-'}`,
        `mode     ${nav.mode}${nav.busy ? ' (moving)' : ''}`,
        `at       #${snapshotToHash(nav)}`,
        `space    ${nav.space ?? '-'}`,
        `action   ${lastAction}`,
      ].join('\n')}
    </pre>
  )
}
