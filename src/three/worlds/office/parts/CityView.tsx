import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  type Texture,
} from 'three'
import {
  FAR_LAYER,
  NEAR_LAYER,
  cloudTexture,
  hazeTexture,
  skyTexture,
  skyline,
  starPositions,
  type SkylineLayer,
} from '../kit/city'
import type { CityPreset } from '../themes'

const SKY_Z = -60
const STARS = 260

/**
 * The view through the north windows (plan §6.5): a day skyline with drifting clouds, or
 * the night city with lit windows, stars and blinking roof beacons. Flat cards far outside;
 * every colour and opacity comes from the theme, so it blends with the rest of the office.
 */
export function CityView({ city }: { city: CityPreset }) {
  const clouds = useRef<Mesh>(null)
  const beacons = useRef<Group>(null)
  const stars = useMemo(() => starPositions(STARS, SKY_Z + 1), [])

  useFrame(({ clock }, delta) => {
    const drift = (clouds.current?.material as MeshBasicMaterial | undefined)?.alphaMap
    if (drift) drift.offset.x += delta * 0.002
    // Roof beacons blink together, about once a second.
    if (beacons.current) beacons.current.visible = clock.elapsedTime % 1.4 < 0.25
  })

  const far = skyline(FAR_LAYER)
  const near = skyline(NEAR_LAYER)
  return (
    <group>
      <mesh position={[0, 10, SKY_Z]}>
        <planeGeometry args={[240, 110]} />
        <meshBasicMaterial color={city.sky} map={skyTexture()} toneMapped={false} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[stars, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#ffffff"
          size={1.6}
          sizeAttenuation={false}
          transparent
          opacity={city.stars}
          depthWrite={false}
          toneMapped={false}
        />
      </points>
      <mesh ref={clouds} position={[0, 13, SKY_Z + 2]}>
        <planeGeometry args={[220, 18]} />
        <meshBasicMaterial
          color="#ffffff"
          alphaMap={cloudTexture()}
          transparent
          opacity={city.clouds}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, -48]}>
        <planeGeometry args={[200, 30]} />
        <meshBasicMaterial
          color={city.haze}
          alphaMap={hazeTexture()}
          transparent
          opacity={city.hazeOpacity}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <Skyline
        layer={FAR_LAYER}
        silhouette={far.silhouette}
        lights={far.lights}
        city={city}
        colour={city.far}
      />
      <Skyline
        layer={NEAR_LAYER}
        silhouette={near.silhouette}
        lights={near.lights}
        city={city}
        colour={city.near}
      />
      <group ref={beacons}>
        {[...far.beacons, ...near.beacons].map((position) => (
          <mesh key={position.join()} position={position}>
            <sphereGeometry args={[0.18, 8, 6]} />
            <meshBasicMaterial
              color="#ff4d3d"
              transparent
              opacity={city.stars}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Skyline({
  layer,
  silhouette,
  lights,
  city,
  colour,
}: {
  layer: SkylineLayer
  silhouette: Texture
  lights: Texture
  city: CityPreset
  colour: string
}) {
  const height = layer.top - layer.bottom
  const y = (layer.top + layer.bottom) / 2
  return (
    <group position={[0, y, layer.z]}>
      <mesh>
        <planeGeometry args={[layer.width, height]} />
        <meshBasicMaterial
          color={colour}
          alphaMap={silhouette}
          alphaTest={0.5}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={[layer.width, height]} />
        <meshBasicMaterial
          color={city.lights}
          alphaMap={lights}
          transparent
          opacity={city.lightsOpacity}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}
