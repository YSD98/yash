import type { HoloCategory } from '../config/sections'

/**
 * Projects by category (plan §3.2). PLACEHOLDER entries until Yash supplies the real ones
 * (plan §6.6); the navigation, deep links, counters and 3D panels already work from them.
 * Keep each `slug` stable once published: it is used in deep links (#projects/web/<slug>)
 * and for the future case-study pages.
 *
 * Media paths are relative to the site root (files go in public/media/, plan §4.10).
 * Leave them out until the files exist: the screens then show a labelled placeholder.
 */
export interface ProjectLink {
  label: string
  url: string
}

export interface ProjectMedia {
  /** A short muted loop (MP4, 720p, 15–30 s). */
  video?: string
  /** A still shown before the video plays, in lite mode, and where video can't autoplay. */
  poster?: string
}

/** One screenshot of a web project, shown by the projector. */
export interface Slide {
  caption: string
  /** A WebP screenshot, 1600 px wide. */
  image?: string
}

export interface Project {
  slug: string
  title: string
  summary: string
  highlights: string[]
  tags: string[]
  year?: string
  /** Games only: shown in the strip under the curved screen. */
  genre?: string
  platform?: string
  /** The first link is the primary one: "select" opens it. */
  links: ProjectLink[]
  media?: ProjectMedia
  /** Web projects only: the slide deck shown by the projector. */
  slides?: Slide[]
}

// Placeholder links point at the GitHub profile until each project has its own.
const placeholderLinks = (slug: string): ProjectLink[] => [
  { label: slug.startsWith('game') ? 'Play' : 'View project', url: 'https://github.com/YSD98' },
]

const placeholderSlides = (count: number): Slide[] =>
  Array.from({ length: count }, (_, i) => ({ caption: `Screenshot ${i + 1} (placeholder)` }))

export const projects: Record<HoloCategory, Project[]> = {
  arvr: [
    {
      slug: 'arvr-project-one',
      title: 'AR/VR project one',
      summary: 'Placeholder summary: one or two lines on what the project is and who it was for.',
      highlights: [
        'Placeholder highlight about the core interaction',
        'Placeholder highlight about performance on the headset',
        'Placeholder highlight about the result',
      ],
      tags: ['Unity', 'C#', 'Meta Quest', 'XR Interaction Toolkit'],
      year: '2025',
      links: placeholderLinks('arvr-project-one'),
    },
    {
      slug: 'arvr-project-two',
      title: 'AR/VR project two',
      summary: 'Placeholder summary for a mixed reality project.',
      highlights: ['Placeholder highlight one', 'Placeholder highlight two'],
      tags: ['Unity', 'HoloLens / MRTK', 'OpenXR'],
      year: '2024',
      links: placeholderLinks('arvr-project-two'),
    },
    {
      slug: 'arvr-project-three',
      title: 'AR/VR project three',
      summary: 'Placeholder summary for a mobile AR project.',
      highlights: ['Placeholder highlight one', 'Placeholder highlight two'],
      tags: ['Unity', 'AR Foundation'],
      year: '2023',
      links: placeholderLinks('arvr-project-three'),
    },
  ],
  games: [
    {
      slug: 'game-one',
      title: 'Game one',
      summary: 'Placeholder summary of the game and its hook.',
      highlights: ['Placeholder highlight one', 'Placeholder highlight two'],
      tags: ['Unity', 'C#', 'Shaders'],
      genre: 'Action',
      platform: 'PC',
      year: '2025',
      links: placeholderLinks('game-one'),
    },
    {
      slug: 'game-two',
      title: 'Game two',
      summary: 'Placeholder summary of the game and its hook.',
      highlights: ['Placeholder highlight one'],
      tags: ['Unity', 'Physics'],
      genre: 'Puzzle',
      platform: 'Mobile',
      year: '2024',
      links: placeholderLinks('game-two'),
    },
    {
      slug: 'game-three',
      title: 'Game three',
      summary: 'Placeholder summary of the game and its hook.',
      highlights: ['Placeholder highlight one'],
      tags: ['Unity', 'VR'],
      genre: 'Arcade',
      platform: 'Meta Quest',
      year: '2023',
      links: placeholderLinks('game-three'),
    },
  ],
  web: [
    {
      slug: 'web-project-one',
      title: 'Web project one',
      summary: 'Placeholder summary of the web app.',
      highlights: ['Placeholder highlight one', 'Placeholder highlight two'],
      tags: ['React', 'TypeScript', 'three.js'],
      year: '2025',
      links: placeholderLinks('web-project-one'),
      slides: placeholderSlides(4),
    },
    {
      slug: 'web-project-two',
      title: 'Web project two',
      summary: 'Placeholder summary of the web app.',
      highlights: ['Placeholder highlight one'],
      tags: ['React', 'Node'],
      year: '2024',
      links: placeholderLinks('web-project-two'),
      slides: placeholderSlides(3),
    },
    {
      slug: 'web-project-three',
      title: 'Web project three',
      summary: 'Placeholder summary of the web app.',
      highlights: ['Placeholder highlight one'],
      tags: ['TypeScript', 'WebXR'],
      year: '2023',
      links: placeholderLinks('web-project-three'),
      slides: placeholderSlides(5),
    },
  ],
}

/** Slides shown for a project: web projects have several, the others count as one. */
export const slideCount = (project: Project | undefined) =>
  Math.max(1, project?.slides?.length ?? 1)

/** The link "select" opens. */
export const primaryLink = (project: Project | undefined) => project?.links[0]?.url
