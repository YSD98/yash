import { Suspense, useState } from 'react'
import { useThree } from '@react-three/fiber'
import { BackSide, DoubleSide, Quaternion, Vector3 } from 'three'
import { activeWorld } from '../../config/activeWorld'
import type { HoloCategory } from '../../config/sections'
import { projects, slideCount, type Project } from '../../content/projects'
import { useNavStore, type HoloFocus } from '../../state/nav'
import { useAppStore } from '../../state/store'
import {
  Button3D,
  Card3D,
  CurvedScreen,
  Row,
  Tag,
  TextBlock,
  VideoScreen,
  useHudMetrics,
  useTokens,
  type SizeListener,
} from '../ui3d'
import { Box } from '../greybox/Box'
import type { Vec3 } from '../worlds/types'
import { ITEM_COLORS } from '../worlds/office/palette'
import { holoThemes } from './themes'
import { arvrLayout, gamesLayout, holoFitBox, pixelsPerMetre, webLayout } from './layout'

/** Text in a space is a little larger than the HUD's, since it is the thing being read. */
const HOLO_TEXT_BOOST = 1.1

/**
 * Text sizes (metres) that land at a readable pixel size on this screen: each space frames
 * a different area, so a metre is worth a different number of pixels in each.
 */
function useHoloText(category: HoloCategory) {
  const size = useThree((state) => state.size)
  const metrics = useHudMetrics()
  const box = holoFitBox(category, size.width / Math.max(1, size.height))
  const perMetre = pixelsPerMetre(box, size.width, size.height)
  return {
    body: (metrics.text * HOLO_TEXT_BOOST) / perMetre,
    small: (metrics.small * HOLO_TEXT_BOOST) / perMetre,
  }
}

/**
 * The three project spaces (plan §3.2), far below the office in the same scene; only the
 * space being entered, shown or left is mounted. The rooms are still greybox (phase 7
 * builds them); the content is real: screens, titles, highlights, tags and links.
 * The camera frames each space's content to fit the screen (see layout.ts).
 */
export function HoloSpaces() {
  const focus = useNavStore((state) => state.focus)
  const space = useNavStore((state) => state.space)
  // Remember the last item per category, so a space keeps its content while fading out.
  const [last, setLast] = useState<Partial<Record<HoloCategory, HoloFocus>>>({})
  if (focus?.type === 'holo' && last[focus.category] !== focus) {
    setLast({ ...last, [focus.category]: focus })
  }

  const mounted = new Set<HoloCategory>()
  if (focus?.type === 'holo') mounted.add(focus.category)
  if (space) mounted.add(space)

  return (
    <>
      {[...mounted].map((category) => (
        <Space
          key={category}
          focus={last[category] ?? { type: 'holo', category, index: 0, slide: 0 }}
        />
      ))}
    </>
  )
}

function Space({ focus }: { focus: HoloFocus }) {
  const { origin } = activeWorld.holoSpaces[focus.category]
  const t = holoThemes[useAppStore((state) => state.theme)]
  const project = projects[focus.category][focus.index]
  return (
    <group position={origin}>
      {/* Enclosure, floor grid and light. */}
      <mesh position={[0, 4, 0]}>
        <sphereGeometry args={[14, 32, 16]} />
        <meshBasicMaterial color={t.sky} side={BackSide} />
      </mesh>
      {/* White lines tinted through the material, so the tint can blend between themes. */}
      <gridHelper args={[24, 24, '#ffffff', '#ffffff']} material-color={t.grid} />
      <ambientLight intensity={t.ambient} />
      <pointLight position={[0, 4, 4]} intensity={t.key} />
      {/* Text suspends while a font loads for the first time: keep the room up meanwhile. */}
      <Suspense fallback={null}>
        {project && focus.category === 'arvr' && <ArVrItem project={project} index={focus.index} />}
        {project && focus.category === 'games' && (
          <GamesItem project={project} index={focus.index} />
        )}
        {project && focus.category === 'web' && (
          <WebItem project={project} index={focus.index} slide={focus.slide} />
        )}
      </Suspense>
    </group>
  )
}

/** The project's links as buttons; the first one is what "select" opens. */
function LinkButtons({
  project,
  size,
  onSize,
}: {
  project: Project
  size: number
  onSize?: SizeListener
}) {
  return (
    <Row gap={size * 0.6} onSize={onSize}>
      {project.links.map((link, i) => (
        <Button3D
          key={link.url + link.label}
          label={link.label}
          href={link.url}
          size={size}
          variant={i === 0 ? 'primary' : 'secondary'}
          anchor="topLeft"
        />
      ))}
    </Row>
  )
}

/** Two floating panels: the video on the left, the info on the right (stacked when tall). */
function ArVrItem({ project, index }: { project: Project; index: number }) {
  const size = useThree((state) => state.size)
  const layout = arvrLayout(size.width / Math.max(1, size.height))
  const { info } = layout
  const { body, small } = useHoloText('arvr')
  const meta = [project.year, ...project.tags.slice(0, 1)].filter(Boolean).join(' · ')
  return (
    <group>
      <VideoScreen
        position={layout.video.position}
        rotation={layout.video.rotation}
        width={layout.video.width}
        height={layout.video.height}
        video={project.media?.video}
        poster={project.media?.poster}
        label={project.title}
        caption="Video coming soon"
        color={ITEM_COLORS[index % ITEM_COLORS.length]}
      />
      <Card3D
        position={info.position}
        rotation={info.rotation}
        width={info.width}
        padding={0.08}
        gap={body * 0.7}
        maxHeight={info.maxHeight}
        anchorY={info.anchorY}
      >
        <TextBlock key="title" size={body * 1.45} font="display" width={info.width - 0.16}>
          {project.title}
        </TextBlock>
        {meta ? (
          <TextBlock key="meta" size={small} font="bodyBold" color="accent">
            {meta}
          </TextBlock>
        ) : null}
        <TextBlock key="summary" size={body} width={info.width - 0.16}>
          {project.summary}
        </TextBlock>
        {project.highlights.length ? (
          <TextBlock key="highlights" size={small} color="muted" width={info.width - 0.16}>
            {project.highlights.map((line) => `•  ${line}`).join('\n')}
          </TextBlock>
        ) : null}
        <Row key="tags" gap={body * 0.35} maxWidth={info.width - 0.16}>
          {project.tags.map((tag) => (
            <Tag key={tag} label={tag} size={small * 0.88} />
          ))}
        </Row>
        <LinkButtons key="links" project={project} size={small} />
      </Card3D>
    </group>
  )
}

/** A large curved screen showing the game, with an info strip below it. */
function GamesItem({ project, index }: { project: Project; index: number }) {
  const { screen, strip } = gamesLayout
  const { body, small } = useHoloText('games')
  const meta = [project.genre, project.platform, project.year].filter(Boolean).join(' · ')
  return (
    <group>
      <CurvedScreen
        position={screen.position}
        radius={screen.radius}
        arc={screen.arc}
        height={screen.height}
        video={project.media?.video}
        poster={project.media?.poster}
        label={project.title}
        caption="Gameplay video coming soon"
        color={ITEM_COLORS[index % ITEM_COLORS.length]}
      />
      <Card3D
        position={strip.position}
        width={strip.width}
        padding={0.07}
        gap={body * 0.5}
        maxHeight={strip.maxHeight}
        anchorY="top"
      >
        <TextBlock key="title" size={body * 1.35} font="display" width={strip.width - 0.14}>
          {project.title}
        </TextBlock>
        {meta ? (
          <TextBlock key="meta" size={small} font="bodyBold" color="accent">
            {meta}
          </TextBlock>
        ) : null}
        <TextBlock key="summary" size={body} width={strip.width - 0.14}>
          {project.summary}
        </TextBlock>
        <LinkButtons key="links" project={project} size={small} />
      </Card3D>
    </group>
  )
}

/** The projector's light cone: a cylinder from the screen (wide end) to the projector. */
const CONE = (() => {
  const from = new Vector3(...webLayout.screen.position)
  const direction = new Vector3(...webLayout.projector).sub(from)
  return {
    position: from.clone().addScaledVector(direction, 0.5),
    quaternion: new Quaternion().setFromUnitVectors(
      new Vector3(0, 1, 0),
      direction.clone().normalize(),
    ),
    length: direction.length(),
  }
})()

/** A projector shining onto a flat screen; each project is a deck of slides. */
function WebItem({ project, index, slide }: { project: Project; index: number; slide: number }) {
  const theme = useTokens()
  const { screen, caption } = webLayout
  const slides = slideCount(project)
  const current = project.slides?.[slide]
  const { body, small } = useHoloText('web')
  return (
    <group>
      <VideoScreen
        position={screen.position}
        width={screen.width}
        height={screen.height}
        poster={current?.image}
        label={project.title}
        caption={current?.caption ?? 'Screenshot coming soon'}
        color={ITEM_COLORS[index % ITEM_COLORS.length]}
        bezel={false}
        brightness={0.92}
      />
      <Box size={[0.4, 0.18, 0.4]} position={webLayout.projector} color="#334155" />
      <mesh position={CONE.position} quaternion={CONE.quaternion}>
        <cylinderGeometry args={[0.05, 1.0, CONE.length, 24, 1, true]} />
        <meshBasicMaterial
          color="#fff7d6"
          transparent
          opacity={0.07}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>
      <SlideBar
        count={slides}
        active={slide}
        position={[0, screen.position[1] - screen.height / 2 - 0.06, -0.15]}
        color={theme.accent}
      />
      <Card3D
        position={caption.position}
        width={caption.width}
        padding={0.07}
        gap={body * 0.5}
        maxHeight={caption.maxHeight}
        anchorY="top"
      >
        <TextBlock key="title" size={body * 1.35} font="display" width={caption.width - 0.14}>
          {project.title}
        </TextBlock>
        <TextBlock key="summary" size={body} width={caption.width - 0.14}>
          {project.summary}
        </TextBlock>
        <Row key="tags" gap={body * 0.35} maxWidth={caption.width - 0.14}>
          {project.tags.map((tag) => (
            <Tag key={tag} label={tag} size={small * 0.88} />
          ))}
        </Row>
        <LinkButtons key="links" project={project} size={small} />
      </Card3D>
    </group>
  )
}

/** One bar per slide under the projector screen; the current one is lit. */
function SlideBar({
  count,
  active,
  position,
  color,
}: {
  count: number
  active: number
  position: Vec3
  color: string
}) {
  if (count < 2) return null
  const w = 0.16
  const gap = 0.05
  return (
    <group position={position}>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} position={[(i - (count - 1) / 2) * (w + gap), 0, 0]}>
          <planeGeometry args={[w, 0.025]} />
          <meshBasicMaterial color={i === active ? color : '#64748b'} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
