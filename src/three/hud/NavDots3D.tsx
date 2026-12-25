import { useEffect, useRef, useState, type RefObject } from 'react'
import { useCursor } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import type { Group } from 'three'
import { SECTION_LABELS, SECTIONS, type SectionId } from '../../config/sections'
import { dispatchFromPointer } from '../../input/actions'
import { useNavStore } from '../../state/nav'
import { Panel, TextBlock, useHudMetrics, useTokens } from '../ui3d'

const GAP = 26
const MARGIN = 26
/** After arriving in a view, its name shows beside its dot for this long. */
const LABEL_MS = 2200

/**
 * One dot per view down the right edge (plan §4.4): the current one is larger and in the
 * accent colour. Hovering a dot shows the view's name, and so does arriving in a view.
 * Clicking a dot flies there.
 */
export function NavDots3D() {
  const size = useThree((state) => state.size)
  const current = useNavStore((state) => state.section)
  const changedAt = useRef(0)
  const top = ((SECTIONS.length - 1) * GAP) / 2

  useEffect(() => {
    // The dots appear once the tour starts (and again after leaving a focused item):
    // show the current view's name then, and whenever the view changes.
    changedAt.current = performance.now()
    return useNavStore.subscribe((state, previous) => {
      if (state.section !== previous.section) changedAt.current = performance.now()
    })
  }, [])

  return (
    <group position={[size.width / 2 - MARGIN, 0, 0]}>
      {SECTIONS.map((section, i) => (
        <Dot
          key={section}
          section={section}
          y={top - i * GAP}
          active={section === current}
          changedAt={changedAt}
        />
      ))}
    </group>
  )
}

function Dot({
  section,
  y,
  active,
  changedAt,
}: {
  section: SectionId
  y: number
  active: boolean
  changedAt: RefObject<number>
}) {
  const dot = useRef<Group>(null)
  const label = useRef<Group>(null)
  const [hovered, setHovered] = useState(false)
  const [labelWidth, setLabelWidth] = useState(0)
  const theme = useTokens()
  const metrics = useHudMetrics()
  useCursor(hovered)

  useFrame((_, delta) => {
    if (dot.current) easing.damp3(dot.current.scale, active ? 1.6 : hovered ? 1.3 : 1, 0.12, delta)
    if (label.current) {
      const recent = active && performance.now() - changedAt.current < LABEL_MS
      label.current.visible = labelWidth > 0 && (hovered || recent)
    }
  })

  const pad = metrics.small * 0.6
  const height = metrics.small * 1.9
  return (
    <group position={[0, y, 0]}>
      <group ref={dot}>
        <mesh>
          <circleGeometry args={[4.5, 24]} />
          <meshBasicMaterial
            color={active || hovered ? theme.accent : theme.fg}
            transparent
            opacity={active ? 1 : 0.55}
          />
        </mesh>
      </group>
      {/* The view's name, to the left of the dot. */}
      <group ref={label} position={[-16, 0, 0]} visible={false}>
        <Panel
          position={[-labelWidth / 2 - pad, 0, 0]}
          width={labelWidth + pad * 2}
          height={height}
          radius={height / 2}
          color={theme.panel}
          opacity={0.9}
        />
        <TextBlock
          size={metrics.small}
          font="bodyBold"
          color={active ? 'accent' : 'fg'}
          anchorX="right"
          anchorY="middle"
          position={[-pad, 0, 1]}
          onSize={(w) => setLabelWidth(w)}
        >
          {SECTION_LABELS[section]}
        </TextBlock>
      </group>
      {/* A larger invisible hit area, easier to tap. */}
      <mesh
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => {
          event.stopPropagation()
          dispatchFromPointer({ type: 'goto', section })
        }}
      >
        <circleGeometry args={[12, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}
