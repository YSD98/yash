/**
 * The tour's views, in order (plan §3). Reordering the tour is a change to this list.
 * The intro (door) is not a section: it plays once, before the first one.
 */
export const SECTIONS = ['hero', 'projects', 'experience', 'about', 'contact'] as const
export type SectionId = (typeof SECTIONS)[number]

export const SECTION_LABELS: Record<SectionId, string> = {
  hero: 'Desk',
  projects: 'Projects',
  experience: 'Experience',
  about: 'About',
  contact: 'Contact',
}

/** The project categories shown by the hologram, each with its own space (plan §3.2). */
export const HOLO_CATEGORIES = ['arvr', 'games', 'web'] as const
export type HoloCategory = (typeof HOLO_CATEGORIES)[number]

export const HOLO_LABELS: Record<HoloCategory, string> = {
  arvr: 'AR/VR',
  games: 'Games',
  web: 'Web',
}

export const isSection = (value: unknown): value is SectionId =>
  (SECTIONS as readonly unknown[]).includes(value)

export const isHoloCategory = (value: unknown): value is HoloCategory =>
  (HOLO_CATEGORIES as readonly unknown[]).includes(value)
