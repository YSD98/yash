import { HOLO_CATEGORIES, isHoloCategory, isSection } from '../config/sections'
import { experience } from '../content/experience'
import { projects } from '../content/projects'
import type { NavSnapshot } from '../state/nav'

/**
 * Deep links (plan §4.4): #hero, #projects, #projects/<category>/<slug>, #experience,
 * #experience/<company-slug>, #about, #contact.
 */
export function snapshotToHash(snapshot: Pick<NavSnapshot, 'section' | 'focus'>): string {
  const { focus } = snapshot
  if (focus?.type === 'holo') {
    const slug = projects[focus.category][focus.index]?.slug
    return slug ? `projects/${focus.category}/${slug}` : `projects/${focus.category}`
  }
  if (focus?.type === 'frame') {
    const slug = experience[focus.index]?.slug
    return slug ? `experience/${slug}` : 'experience'
  }
  return snapshot.section
}

/** Reads a hash into a starting point. Unknown or empty hashes give {} (start at the desk). */
export function parseHash(hash: string): Partial<NavSnapshot> {
  let path: string
  try {
    path = decodeURIComponent(hash.replace(/^#\/?/, ''))
  } catch {
    return {}
  }
  const [section, first, second] = path.split('/').filter(Boolean)
  if (!isSection(section)) return {}

  if (section === 'projects' && isHoloCategory(first)) {
    // An unknown or missing slug opens the category at its first project.
    const index = Math.max(
      0,
      projects[first].findIndex((project) => project.slug === second),
    )
    return {
      section,
      focus: { type: 'holo', category: first, index, slide: 0 },
      hubIndex: HOLO_CATEGORIES.indexOf(first),
    }
  }
  if (section === 'experience' && first) {
    const index = experience.findIndex((entry) => entry.slug === first)
    if (index >= 0) return { section, focus: { type: 'frame', index }, frameIndex: index }
  }
  return { section, focus: null }
}
