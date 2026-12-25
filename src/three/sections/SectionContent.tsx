import { ContactContent } from './ContactContent'
import { ExperienceContent } from './ExperienceContent'
import { HeroContent } from './HeroContent'

/**
 * The views' 3D content (plan §4.3), placed at the active world's anchors only: it knows
 * nothing about the room's furniture. Text that must read on every screen size (labels,
 * the speech callout, choices, the contact app) lives in the HUD instead (hud/).
 */
export function SectionContent() {
  return (
    <>
      <HeroContent />
      <ExperienceContent />
      <ContactContent />
    </>
  )
}
