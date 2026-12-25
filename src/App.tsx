import { useEffect } from 'react'
import { useProgress } from '@react-three/drei'
import { A11yMirror } from './app/A11yMirror'
import { DebugOverlay } from './app/DebugOverlay'
import { ErrorBoundary } from './app/ErrorBoundary'
import { InputController } from './input/InputController'
import { loaderBus } from './loader/bus'
import { flags } from './shell/flags'
import Experience from './three/Experience.tsx'

/** Forwards asset loading progress to the 2D loader. */
function ProgressReporter() {
  const { loaded, total } = useProgress()
  useEffect(() => {
    loaderBus.assets.set({ loaded, total })
  }, [loaded, total])
  return null
}

export default function App() {
  return (
    <ErrorBoundary>
      <ProgressReporter />
      <InputController />
      <Experience />
      {flags.debug && <DebugOverlay />}
      <A11yMirror />
    </ErrorBoundary>
  )
}
