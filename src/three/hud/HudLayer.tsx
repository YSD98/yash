import { Suspense } from 'react'
import { Hud, OrthographicCamera } from '@react-three/drei'
import { flags } from '../../shell/flags'
import { fullscreenSupported } from '../../shell/fullscreen'
import { useNavStore } from '../../state/nav'
import { useAppStore } from '../../state/store'
import { AboutHud } from './AboutHud'
import { ContactApp } from './ContactApp'
import { FocusHud } from './FocusHud'
import { FullscreenButton3D } from './FullscreenButton3D'
import { HeroHud } from './HeroHud'
import { IntroHint } from './IntroHint'
import { NavDots3D } from './NavDots3D'
import { SceneLabels } from './SceneLabels'
import { ThemeBlendScope } from '../theme/ThemeBlend'
import { ScreenFade } from './ScreenFade'
import { ThemeToggle3D } from './ThemeToggle3D'

/**
 * The 3D overlay drawn on top of the scene: fixed to the screen, with its own orthographic
 * camera in CSS-pixel units. It holds everything that must read at the same size on every
 * device: hints, labels pinned to the room, the About dialogue, the focus controls and the
 * contact app, plus the corner buttons (theme toggle, full screen). The project-space
 * devices (phase 7) join it.
 */
export function HudLayer() {
  const isHandheld = useAppStore((state) => state.device.isHandheld)
  const touring = useNavStore((state) => state.mode === 'tour')
  const focused = useNavStore((state) => state.focus !== null)
  const showFullscreen = (isHandheld || flags.debug) && fullscreenSupported()

  return (
    <Hud renderPriority={1}>
      <OrthographicCamera makeDefault position={[0, 0, 100]} />
      <ThemeBlendScope />
      {/* Fonts are preloaded with the scene; this only guards a first use. */}
      <Suspense fallback={null}>
        <IntroHint />
        {touring && (
          <>
            {!focused && <NavDots3D />}
            <HeroHud />
            <SceneLabels />
            <AboutHud />
            <FocusHud />
            <ContactApp />
          </>
        )}
      </Suspense>
      {showFullscreen && <FullscreenButton3D />}
      <ThemeToggle3D slot={showFullscreen ? 1 : 0} />
      <ScreenFade />
    </Hud>
  )
}
