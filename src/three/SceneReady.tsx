import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { loaderBus } from '../loader/bus'

/**
 * Tells the loader the scene is ready: placed inside the Suspense boundary, so it only
 * mounts once every asset has loaded. It compiles all shaders before reporting, so the
 * first camera move after "Enter" doesn't stutter.
 */
export function SceneReady() {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const camera = useThree((state) => state.camera)
  const reported = useRef(false)

  useFrame(() => {
    if (reported.current) return
    reported.current = true
    gl.compileAsync(scene, camera)
      .catch(() => undefined) // compiling early is an optimisation; never block the site on it
      .finally(() => requestAnimationFrame(() => loaderBus.ready.set(true)))
  })

  return null
}
