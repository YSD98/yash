import { fonts, type FontRole } from '../theme/fonts'
import { TextBlock } from './ui3d'

/**
 * Loads every 3D-text font with the scene (inside its Suspense boundary), so the loader
 * waits for them and no text pops in later. Renders nothing visible.
 */
export function FontPreload() {
  return (
    <group visible={false}>
      {(Object.keys(fonts) as FontRole[]).map((font) => (
        <TextBlock key={font} font={font} size={0.01}>
          .
        </TextBlock>
      ))}
    </group>
  )
}
