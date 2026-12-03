import { HOLO_CATEGORIES, HOLO_LABELS, SECTION_LABELS } from '../config/sections'
import { aboutChoices } from '../content/about'
import { experience } from '../content/experience'
import { projects, slideCount } from '../content/projects'
import { useNavStore } from '../state/nav'
import { useAppStore } from '../state/store'

/**
 * TEMPORARY (phase 2): a plain-text readout of where the visitor is in the greybox tour,
 * until the 3D text arrives in phase 3.
 */
export function StatusBadge() {
  const nav = useNavStore()
  const isHandheld = useAppStore((state) => state.device.isHandheld)
  if (nav.mode === 'waiting') return null

  let where: string
  const { focus } = nav
  if (nav.mode === 'intro') {
    where = isHandheld
      ? 'Opening the door… (tap or swipe to skip)'
      : 'Opening the door… (any key skips)'
  } else if (focus?.type === 'holo') {
    const items = projects[focus.category]
    const slides = slideCount(items[focus.index])
    where = `Projects › ${HOLO_LABELS[focus.category]} · ${focus.index + 1}/${items.length}`
    if (slides > 1) where += ` · slide ${focus.slide + 1}/${slides}`
  } else if (focus?.type === 'frame') {
    const entry = experience[focus.index]
    where = `Experience › ${entry.company} · ${focus.index + 1}/${experience.length}`
  } else if (focus?.type === 'tablet') {
    where = 'Contact › tablet'
  } else if (nav.section === 'projects') {
    where = `Projects · pick a category: ${HOLO_LABELS[HOLO_CATEGORIES[nav.hubIndex]]}`
  } else if (nav.section === 'experience') {
    where = `Experience · ${experience[nav.frameIndex].company}`
  } else if (nav.section === 'about') {
    const choice = aboutChoices[nav.choiceIndex]
    where = `About · ▸ ${choice.question}${nav.asked.length ? ` (${nav.asked.length} asked)` : ''}`
  } else {
    where = SECTION_LABELS[nav.section]
  }

  return <div className="phase-badge">Greybox (phase 2) · {where}</div>
}
