import type { HoloCategory } from '../config/sections'

/**
 * Projects by category. PLACEHOLDER entries until Yash supplies the real ones (plan §6.6);
 * the navigation, deep links and counters already work from this list.
 * Keep each `slug` stable once published: it is used in deep links (#projects/web/<slug>)
 * and for the future case-study pages.
 */
export interface Project {
  slug: string
  title: string
  summary: string
  /** Opened by "select" inside the project space. */
  link?: string
  /** Web projects only: how many screenshot slides the projector shows. */
  slides?: number
}

export const projects: Record<HoloCategory, Project[]> = {
  arvr: [
    { slug: 'arvr-project-one', title: 'AR/VR project one', summary: 'Placeholder.' },
    { slug: 'arvr-project-two', title: 'AR/VR project two', summary: 'Placeholder.' },
    { slug: 'arvr-project-three', title: 'AR/VR project three', summary: 'Placeholder.' },
  ],
  games: [
    { slug: 'game-one', title: 'Game one', summary: 'Placeholder.' },
    { slug: 'game-two', title: 'Game two', summary: 'Placeholder.' },
    { slug: 'game-three', title: 'Game three', summary: 'Placeholder.' },
  ],
  web: [
    { slug: 'web-project-one', title: 'Web project one', summary: 'Placeholder.', slides: 4 },
    { slug: 'web-project-two', title: 'Web project two', summary: 'Placeholder.', slides: 3 },
    { slug: 'web-project-three', title: 'Web project three', summary: 'Placeholder.', slides: 5 },
  ],
}

/** Slides shown for a project: web projects have several, the others count as one. */
export const slideCount = (project: Project | undefined) => Math.max(1, project?.slides ?? 1)
