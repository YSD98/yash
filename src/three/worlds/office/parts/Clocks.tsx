import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, type Group } from 'three'
import { CLOCK_CANVAS, drawClock } from '../kit/clockFace'
import { ANALOG_CLOCK, DIGITAL_CLOCK, DIGITAL_CLOCK_SIZE } from '../props'

const FACE_OUT = -Math.PI / 2

/**
 * The clocks on the wall behind the desk (plan §3.1). Both show the visitor's own time,
 * read from their browser: no fixed time zone.
 */
export function Clocks({ led, glow }: { led: string; glow: number }) {
  return (
    <group>
      <AnalogClock />
      <DigitalClock led={led} glow={glow} />
    </group>
  )
}

/** Hands driven by `new Date()` every frame; the second hand sweeps smoothly. */
function AnalogClock() {
  const hour = useRef<Group>(null)
  const minute = useRef<Group>(null)
  const second = useRef<Group>(null)
  useFrame(() => {
    if (!hour.current || !minute.current || !second.current) return
    const now = new Date()
    const s = now.getSeconds() + now.getMilliseconds() / 1000
    const m = now.getMinutes() + s / 60
    const h = (now.getHours() % 12) + m / 60
    // Clockwise as seen from the front (the face looks down +z here).
    second.current.rotation.z = -(s / 60) * Math.PI * 2
    minute.current.rotation.z = -(m / 60) * Math.PI * 2
    hour.current.rotation.z = -(h / 12) * Math.PI * 2
  })
  return (
    <group position={ANALOG_CLOCK} rotation={[0, FACE_OUT, 0]}>
      <group ref={hour} position={[0, 0, 0.034]}>
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[0.016, 0.15, 0.004]} />
          <meshStandardMaterial color="#1f2229" roughness={0.5} />
        </mesh>
      </group>
      <group ref={minute} position={[0, 0, 0.038]}>
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[0.01, 0.21, 0.004]} />
          <meshStandardMaterial color="#1f2229" roughness={0.5} />
        </mesh>
      </group>
      <group ref={second} position={[0, 0, 0.042]}>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.004, 0.25, 0.002]} />
          <meshStandardMaterial color="#c8544c" roughness={0.5} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.044]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.008, 16]} />
        <meshStandardMaterial color="#c8544c" roughness={0.4} />
      </mesh>
    </group>
  )
}

/** Time, day and date as LED digits; redrawn only when the shown value changes. */
function DigitalClock({ led, glow }: { led: string; glow: number }) {
  const { canvas, texture } = useMemo(() => {
    const element = document.createElement('canvas')
    element.width = CLOCK_CANVAS[0]
    element.height = CLOCK_CANVAS[1]
    return { canvas: element, texture: new CanvasTexture(element) }
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  const shown = useRef(-1)
  useFrame(() => {
    const now = new Date()
    // Twice a second, for the blinking colon.
    const tick = Math.floor(now.getTime() / 500)
    if (tick === shown.current) return
    shown.current = tick
    drawClock(canvas, texture, now)
  })
  const [w, h] = DIGITAL_CLOCK_SIZE
  return (
    <group position={DIGITAL_CLOCK} rotation={[0, FACE_OUT, 0]}>
      {/* Just in front of the housing (scenery.ts). */}
      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial
          color="#0b0c10"
          emissive={led}
          emissiveMap={texture}
          emissiveIntensity={glow}
          roughness={0.3}
        />
      </mesh>
    </group>
  )
}
