import { useAppStore } from '../../../state/store'
import { tokens } from '../../../theme/tokens'
import type { Vec3 } from '../types'
import { DOOR } from './anchors'
import { CityView } from './parts/CityView'
import { Clocks } from './parts/Clocks'
import { DeskProps } from './parts/Desk'
import { Door } from './parts/Door'
import { EntranceProps } from './parts/Entrance'
import { LoungeProps } from './parts/Lounge'
import { Plants } from './parts/Plants'
import { ExperienceFrames } from './parts/WallOfFame'
import { CEILING_LIGHTS } from './props'
import { StaticOffice } from './StaticOffice'
import { officeThemes, type OfficeTheme } from './themes'

/**
 * "The Office" (phase 5), built entirely in code with three.js: a merged static scene
 * (StaticOffice) plus the parts that move or can be clicked. Day and night come from
 * themes.ts; every themed value is a plain prop, so the theme blend can animate it (no
 * theme values in `args`, and the same objects in both themes). Modelled assets can replace
 * any part later: the camera, avatar and content only use anchors.ts.
 */
export function OfficeWorld() {
  const theme = useAppStore((state) => state.theme)
  const t = officeThemes[theme]
  const accent = tokens[theme].accent
  const c = t.palette
  return (
    <group>
      <OfficeLights t={t} />
      <StaticOffice t={t} />
      <CityView city={t.city} />
      <Door metal={c.metal} />
      <DeskProps t={t} accent={accent} />
      <Clocks led={accent} glow={t.glow.led} />
      <LoungeProps c={c} holoGlow={t.glow.holo} fixtureGlow={t.glow.fixture} accent={accent} />
      <ExperienceFrames frame={c.frame} mat={c.paper} accent={accent} />
      <EntranceProps plate={c.paper} accent={accent} />
      <Plants />
    </group>
  )
}

function OfficeLights({ t }: { t: OfficeTheme }) {
  return (
    <>
      <hemisphereLight
        color={t.hemisphere.sky}
        groundColor={t.hemisphere.ground}
        intensity={t.hemisphere.intensity}
      />
      <directionalLight position={[2, 6, -8]} intensity={t.key.intensity} color={t.key.color} />
      {/* Ceiling lights: off by day, warm at night. */}
      {CEILING_LIGHTS.map((position: Vec3) => (
        <pointLight
          key={position.join()}
          position={position}
          intensity={t.ceiling.intensity}
          color={t.ceiling.color}
        />
      ))}
      <pointLight
        position={[DOOR.x, 2.4, 7.4]}
        intensity={t.porch.intensity}
        color={t.porch.color}
      />
    </>
  )
}
