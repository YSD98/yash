import { HOLO_CATEGORIES, HOLO_LABELS, SECTION_LABELS } from '../config/sections'
import { aboutChoices, aboutGreeting } from '../content/about'
import { experience } from '../content/experience'
import { projects, slideCount } from '../content/projects'
import type { NavState } from '../state/nav'

/**
 * A short sentence saying where the visitor is in the tour, for screen readers (the A11y
 * mirror's live region announces it on every change).
 */
export function describeLocation(nav: NavState): string {
  const { focus } = nav
  if (nav.mode === 'waiting') return ''
  if (nav.mode === 'intro') return 'Opening the office door. Press any key to skip.'
  if (focus?.type === 'holo') {
    const items = projects[focus.category]
    const project = items[focus.index]
    const slides = slideCount(project)
    let text = `${HOLO_LABELS[focus.category]} projects, ${focus.index + 1} of ${items.length}: ${project?.title ?? ''}.`
    if (slides > 1)
      text += ` Slide ${focus.slide + 1} of ${slides}: ${project?.slides?.[focus.slide]?.caption ?? ''}.`
    return text
  }
  if (focus?.type === 'frame') {
    const entry = experience[focus.index]
    return `Experience ${focus.index + 1} of ${experience.length}: ${entry.role} at ${entry.company}, ${entry.years}.`
  }
  if (focus?.type === 'tablet') return 'Contact details on the tablet.'
  const label = SECTION_LABELS[nav.section]
  if (nav.section === 'projects') {
    return `${label}. Highlighted category: ${HOLO_LABELS[HOLO_CATEGORIES[nav.hubIndex]]}.`
  }
  if (nav.section === 'experience') {
    const entry = experience[nav.frameIndex]
    return `${label}. Highlighted: ${entry.company}, ${entry.role}.`
  }
  if (nav.section === 'about') {
    const answer = aboutChoices.find((choice) => choice.id === nav.answer)
    const said = answer ? answer.answerPages.join(' ') : aboutGreeting
    return `${label}. Yash says: ${said} Highlighted question: ${aboutChoices[nav.choiceIndex]?.question}.`
  }
  return `${label}.`
}
