import { activeWorld } from '../../config/activeWorld'
import { profile } from '../../content/profile'
import { useAppStore } from '../../state/store'
import { Heading3D, TextBlock } from '../ui3d'

/**
 * Hero (plan §3.1): office-lobby signage on the wall behind the desk: extruded metal
 * letters spelling the name, with the title below. The tagline is in the HUD, so it reads
 * on every screen size.
 */
export function HeroContent() {
  const { position, rotation } = activeWorld.anchors.hero.content
  const dark = useAppStore((state) => state.theme) === 'dark'
  return (
    <group position={position} rotation={rotation}>
      <Heading3D
        size={0.42}
        depth={0.06}
        color={dark ? '#d9dee6' : '#8b929c'}
        metalness={0.75}
        roughness={0.3}
        position={[0, 0.2, 0.04]}
      >
        {profile.name.toUpperCase()}
      </Heading3D>
      <TextBlock
        size={0.15}
        font="display"
        anchorX="center"
        anchorY="top"
        letterSpacing={0.06}
        position={[0, -0.12, 0.01]}
      >
        {profile.title.toUpperCase()}
      </TextBlock>
    </group>
  )
}
