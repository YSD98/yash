import {
  events as createPointerEvents,
  type EventManager,
  type RootStore,
} from '@react-three/fiber'
import { toLocalPoint } from '../shell/device'

/**
 * R3F pointer events that keep working when the app is CSS-rotated on phones (plan §4.5).
 * The default handler uses offsetX/offsetY; this one maps clientX/clientY into the app's
 * own coordinates, so raycasting, hover and clicks hit the right objects in both modes.
 * The canvas always fills the shell from its top-left corner.
 */
export function remappedPointerEvents(store: RootStore): EventManager<HTMLElement> {
  const base = createPointerEvents(store)
  return {
    ...base,
    compute(event, state) {
      const point = toLocalPoint(event.clientX, event.clientY)
      state.pointer.set(
        (point.x / state.size.width) * 2 - 1,
        -(point.y / state.size.height) * 2 + 1,
      )
      state.raycaster.setFromCamera(state.pointer, state.camera)
    },
  }
}
