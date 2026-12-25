import { useEffect, useLayoutEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { themeSignal } from '../../shell/theme'
import { useAppStore } from '../../state/store'
import { addBlendScope, captureBefore, startBlend, stepBlend } from './blendEngine'

/** Watches the scene it is mounted in (put one inside the HUD too). */
export function ThemeBlendScope() {
  const scene = useThree((state) => state.scene)
  useEffect(() => addBlendScope(scene), [scene])
  return null
}

/**
 * Runs the animated light/dark change (see blendEngine.ts). Mount once, in the main scene.
 * Before the visitor enters, the loader covers the scene, so the theme just switches.
 */
export function ThemeBlendDriver() {
  const theme = useAppStore((state) => state.theme)

  // The signal fires before React renders the new theme: record the old look.
  useEffect(
    () =>
      themeSignal.subscribe(() => {
        if (useAppStore.getState().entered) captureBefore()
      }),
    [],
  )
  // Runs after the commit that rendered the new theme, before the next frame is drawn.
  useLayoutEffect(() => {
    startBlend()
  }, [theme])
  useFrame((_, delta) => {
    stepBlend(delta)
  })

  return <ThemeBlendScope />
}
