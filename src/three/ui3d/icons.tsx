/**
 * Small vector icons drawn as meshes (the bundled fonts have no arrows, ticks or
 * triangles). Each is centred on its origin and sized by `size` (the icon's height).
 */
const flat = (color: string) => <meshBasicMaterial color={color} toneMapped={false} />

/** A filled triangle pointing right, left, up or down. */
export function Triangle({
  dir = 'right',
  size,
  color,
}: {
  dir?: 'right' | 'left' | 'up' | 'down'
  size: number
  color: string
}) {
  const rotation = { right: 0, up: Math.PI / 2, left: Math.PI, down: -Math.PI / 2 }[dir]
  return (
    // A 3-segment circle is a triangle pointing along +x.
    <mesh rotation={[0, 0, rotation]}>
      <circleGeometry args={[size / 2, 3]} />
      {flat(color)}
    </mesh>
  )
}

/** A tick mark. */
export function Check({ size, color }: { size: number; color: string }) {
  const t = size * 0.18
  return (
    <group position={[-size * 0.05, -size * 0.05, 0]}>
      <mesh position={[-size * 0.2, -size * 0.02, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <planeGeometry args={[size * 0.45, t]} />
        {flat(color)}
      </mesh>
      <mesh position={[size * 0.12, size * 0.12, 0]} rotation={[0, 0, Math.PI / 3.2]}>
        <planeGeometry args={[size * 0.8, t]} />
        {flat(color)}
      </mesh>
    </group>
  )
}

/** An open chevron (like "›"), pointing in `dir`. */
export function Chevron({
  dir = 'down',
  size,
  color,
}: {
  dir?: 'right' | 'left' | 'up' | 'down'
  size: number
  color: string
}) {
  const rotation = { right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2, down: 0 }[dir]
  const t = size * 0.16
  const arm = size * 0.62
  return (
    <group rotation={[0, 0, rotation]}>
      <mesh position={[-size * 0.2, 0, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <planeGeometry args={[arm, t]} />
        {flat(color)}
      </mesh>
      <mesh position={[size * 0.2, 0, 0]} rotation={[0, 0, Math.PI / 4]}>
        <planeGeometry args={[arm, t]} />
        {flat(color)}
      </mesh>
    </group>
  )
}
