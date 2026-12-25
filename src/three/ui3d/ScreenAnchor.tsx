import { useRef, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3, type Group } from 'three'

const point = new Vector3()

/**
 * HUD only: keeps its children on the screen point where a 3D position in the room
 * appears, so labels stay the same readable pixel size on every device (plan §6.4).
 * `bounds` keeps the anchor point at least that far from each screen edge.
 * Hidden while the point is behind the camera.
 */
export function ScreenAnchor({
  at,
  offset = [0, 0],
  bounds,
  children,
}: {
  /** The room position to follow. */
  at: readonly [number, number, number]
  /** Extra screen offset in CSS pixels (x right, y up). */
  offset?: [number, number]
  bounds?: { left: number; right: number; bottom: number; top: number }
  children: ReactNode
}) {
  const group = useRef<Group>(null)
  const size = useThree((state) => state.size)
  const previousRoot = useThree((state) => state.previousRoot)

  useFrame(() => {
    // Inside the HUD portal, the scene camera belongs to the root store.
    const camera = previousRoot?.getState().camera
    if (!group.current || !camera) return
    camera.updateMatrixWorld()
    point.set(at[0], at[1], at[2]).project(camera)
    const visible = point.z < 1
    group.current.visible = visible
    if (!visible) return
    let x = (point.x * size.width) / 2 + offset[0]
    let y = (point.y * size.height) / 2 + offset[1]
    if (bounds) {
      x = Math.min(size.width / 2 - bounds.right, Math.max(-size.width / 2 + bounds.left, x))
      y = Math.min(size.height / 2 - bounds.top, Math.max(-size.height / 2 + bounds.bottom, y))
    }
    group.current.position.set(x, y, 0)
  })

  return <group ref={group}>{children}</group>
}
