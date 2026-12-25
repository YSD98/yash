import { useEffect, useMemo, type ReactElement } from 'react'
import { AdditiveBlending, DoubleSide } from 'three'
import { useAppStore } from '../../../state/store'
import { tokens } from '../../../theme/tokens'
import {
  blobTexture,
  edgeTexture,
  fabricTexture,
  floorTexture,
  glowTexture,
  haloTexture,
  plasterTexture,
  rugTexture,
  woodTexture,
} from './kit/textures'
import { buildScenery, type Role } from './scenery'
import type { OfficeTheme } from './themes'

/**
 * The office's static scenery: one mesh per material role. Colours and glow strengths are
 * plain props from the theme, so the day/night blend animates them.
 */
export function StaticOffice({ t }: { t: OfficeTheme }) {
  const geometries = useMemo(() => buildScenery(), [])
  useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries])
  const accent = tokens[useAppStore((state) => state.theme)].accent
  const materials = useRoleMaterials(t, accent)
  return (
    <group>
      {[...geometries].map(([role, geometry]) => (
        <mesh key={role} geometry={geometry} renderOrder={ORDER[role] ?? 0}>
          {materials[role]}
        </mesh>
      ))}
    </group>
  )
}

/** Overlays draw after the surfaces they lie on. */
const ORDER: Partial<Record<Role, number>> = { shadow: 1, edge: 1, wash: 2, halo: 2, glass: 3 }

function useRoleMaterials(t: OfficeTheme, accent: string): Record<Role, ReactElement> {
  const c = t.palette
  const overlay = {
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  }
  return {
    floor: <meshStandardMaterial color={c.floor} map={floorTexture()} roughness={0.7} />,
    wall: <meshStandardMaterial color={c.wall} map={plasterTexture()} roughness={0.95} />,
    ceiling: <meshStandardMaterial color={c.ceiling} map={plasterTexture()} roughness={0.95} />,
    trim: <meshStandardMaterial color={c.trim} roughness={0.6} />,
    feature: <meshStandardMaterial color={c.feature} map={fabricTexture()} roughness={0.95} />,
    wood: <meshStandardMaterial color={c.wood} map={woodTexture()} roughness={0.65} />,
    woodDark: <meshStandardMaterial color={c.woodDark} map={woodTexture()} roughness={0.65} />,
    sign: <meshStandardMaterial color={c.signPanel} map={woodTexture()} roughness={0.6} />,
    fabric: <meshStandardMaterial color={c.fabric} map={fabricTexture()} roughness={0.95} />,
    fabricAlt: <meshStandardMaterial color={c.fabricAlt} map={fabricTexture()} roughness={0.95} />,
    rug: <meshStandardMaterial color={c.rug} map={rugTexture()} roughness={1} />,
    metal: <meshStandardMaterial color={c.metal} metalness={0.6} roughness={0.35} />,
    dark: <meshStandardMaterial color="#24272e" roughness={0.5} metalness={0.2} />,
    paper: <meshStandardMaterial color={c.paper} roughness={0.8} />,
    tinted: <meshStandardMaterial vertexColors roughness={0.7} />,
    glass: (
      <meshStandardMaterial
        color="#dfefff"
        roughness={0.1}
        metalness={0.1}
        transparent
        opacity={0.1}
        depthWrite={false}
        side={DoubleSide}
      />
    ),
    fixture: (
      <meshStandardMaterial
        color="#f5f1ea"
        emissive="#ffe4bf"
        emissiveIntensity={t.glow.fixture}
        roughness={0.4}
      />
    ),
    shadow: (
      <meshBasicMaterial color="#000000" alphaMap={blobTexture()} opacity={0.45} {...overlay} />
    ),
    edge: (
      <meshBasicMaterial color="#000000" alphaMap={edgeTexture()} opacity={0.22} {...overlay} />
    ),
    wash: (
      <meshBasicMaterial
        color="#ffd9a8"
        alphaMap={glowTexture()}
        opacity={t.glow.picture}
        blending={AdditiveBlending}
        toneMapped={false}
        {...overlay}
      />
    ),
    halo: (
      <meshBasicMaterial
        color={accent}
        alphaMap={haloTexture()}
        opacity={t.glow.sign * 0.35}
        blending={AdditiveBlending}
        toneMapped={false}
        {...overlay}
      />
    ),
  }
}
