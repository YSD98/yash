import { useEffect } from 'react'
import { useAppStore } from '../state/store'
import { dispatch } from './actions'
import { attachGamepad } from './sources/gamepad'
import { attachKeyboard } from './sources/keyboard'
import { attachTouch } from './sources/touch'
import { attachWheel } from './sources/wheel'
import { useHashSync } from './useHashSync'

/**
 * Connects every input source once the visitor has entered the office. Pointer input on
 * 3D objects is handled by the objects themselves (dispatchFromPointer).
 */
export function InputController() {
  const entered = useAppStore((state) => state.entered)

  useEffect(() => {
    // Attached after the loader's Enter press has been handled, so that press doesn't also
    // count as the first action (it would skip the intro straight away).
    if (!entered) return
    const detachers = [
      attachKeyboard(dispatch),
      attachWheel(dispatch),
      attachTouch(dispatch),
      attachGamepad(dispatch),
    ]
    return () => detachers.forEach((detach) => detach())
  }, [entered])

  useHashSync(entered)
  return null
}
