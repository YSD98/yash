import { Hud, OrthographicCamera } from '@react-three/drei'
import { flags } from '../../shell/flags'
import { fullscreenSupported } from '../../shell/fullscreen'
import { useNavStore } from '../../state/nav'
import { useAppStore } from '../../state/store'
import { AboutChoices3D } from './AboutChoices3D'
import { FocusControls3D } from './FocusControls3D'
import { FullscreenButton3D } from './FullscreenButton3D'
import { NavDots3D } from './NavDots3D'
import { ScreenFade } from './ScreenFade'

/**
 * The 3D overlay drawn on top of the scene: fixed to the screen, with its own orthographic
 * camera in CSS-pixel units. The theme toggle (phase 4) and the handheld devices of the
 * project spaces (phase 7) join it later.
 */
export function HudLayer() {
  const isHandheld = useAppStore((state) => state.device.isHandheld)
  const touring = useNavStore((state) => state.mode === 'tour')
  const showFullscreen = (isHandheld || flags.debug) && fullscreenSupported()

  return (
    <Hud renderPriority={1}>
      <OrthographicCamera makeDefault position={[0, 0, 100]} />
      {touring && (
        <>
          <NavDots3D />
          <FocusControls3D />
          <AboutChoices3D />
        </>
      )}
      {showFullscreen && <FullscreenButton3D />}
      <ScreenFade />
    </Hud>
  )
}
