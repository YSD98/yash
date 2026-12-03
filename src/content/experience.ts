/**
 * Work experience, newest first: one large frame each on the wall of fame (plan §3.3).
 * PLACEHOLDER entries until Yash supplies the real ones. The `slug` is used in deep links
 * (#experience/<slug>), so keep it stable once published.
 */
export interface ExperienceEntry {
  slug: string
  company: string
  role: string
  years: string
  /** Opened by "select" while the frame is focused. */
  link?: string
}

export const experience: ExperienceEntry[] = [
  { slug: 'company-a', company: 'Company A', role: 'Role', years: '2024 – now' },
  { slug: 'company-b', company: 'Company B', role: 'Role', years: '2022 – 2024' },
  { slug: 'company-c', company: 'Company C', role: 'Role', years: '2020 – 2022' },
  { slug: 'company-d', company: 'Company D', role: 'Role', years: '2019 – 2020' },
]
