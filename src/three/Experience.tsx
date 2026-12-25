import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { activeWorld } from '../config/activeWorld'
import { showUnsupported } from '../shell/unsupported'
import { useAppStore } from '../state/store'
import { tokens } from '../theme/tokens'
import { AvatarStandIn } from './avatar/AvatarStandIn'
import { CameraRig } from './CameraRig'
import { remappedPointerEvents } from './events'
import { FontPreload } from './FontPreload'
import { HoloSpaces } from './holoSpaces/HoloSpaces'
import { HudLayer } from './hud/HudLayer'
import { SceneReady } from './SceneReady'
import { SectionContent } from './sections/SectionContent'
import { ThemeBlendDriver } from './theme/ThemeBlend'

const World = activeWorld.Component

export default function Experience() {
  const quality = useAppStore((state) => state.quality)
  const theme = useAppStore((state) => state.theme)
  const entered = useAppStore((state) => state.entered)

  return (
    <Canvas
      // While the loader covers the scene, draw only on demand (enough for the first frame
      // and shader compile), leaving the CPU/GPU to the loader's particle animation.
      frameloop={entered ? 'always' : 'demand'}
      // offsetSize: measure the layout size, which stays correct when the app is CSS-rotated.
      resize={{ offsetSize: true }}
      events={remappedPointerEvents}
      camera={{ position: activeWorld.intro.start.position, fov: 50, near: 0.05, far: 200 }}
      dpr={quality === 'lite' ? 1 : [1, 2]}
      gl={{ antialias: quality !== 'lite', powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (event) => {
          event.preventDefault()
          showUnsupported('context-lost')
        })
      }}
    >
      <color attach="background" args={[tokens[theme].bg]} />

      <Suspense fallback={null}>
        <FontPreload />
        <World />
        <SectionContent />
        <HoloSpaces />
        <AvatarStandIn />
        <SceneReady />
      </Suspense>

      <ThemeBlendDriver />
      <CameraRig />
      <HudLayer />
    </Canvas>
  )
}
