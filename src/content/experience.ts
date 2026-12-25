/**
 * Work experience, newest first: one large frame each on the wall of fame (plan §3.3).
 * PLACEHOLDER entries until Yash supplies the real ones. The `slug` is used in deep links
 * (#experience/<slug>), so keep it stable once published.
 *
 * Each frame holds an "experience letter", rendered as 3D text from these fields (it is
 * written from the content, not scanned, so it stays crisp and easy to edit; plan §6.7).
 */
export interface ExperienceEntry {
  slug: string
  company: string
  role: string
  years: string
  location: string
  /** The letter body: one or two short paragraphs. */
  summary: string
  /** 3–4 highlights, listed in the letter. */
  highlights: string[]
  /** Opened by "select" while the frame is focused. */
  link?: string
  /** An SVG logo in public/logos/, extruded in 3D beside the focused frame. */
  logo?: string
  /** The company's brand colour, used for the letterhead and the logo. */
  brandColor: string
}

const placeholder = (
  slug: string,
  company: string,
  years: string,
  brandColor: string,
): ExperienceEntry => ({
  slug,
  company,
  role: 'Placeholder role',
  years,
  location: 'Placeholder City',
  summary:
    'Placeholder letter text: what the team built, what Yash was responsible for, and the impact it had.',
  highlights: [
    'Placeholder highlight about a shipped feature',
    'Placeholder highlight about a technical win',
    'Placeholder highlight about teamwork or leadership',
  ],
  logo: `logos/${slug}.svg`,
  brandColor,
})

export const experience: ExperienceEntry[] = [
  placeholder('company-a', 'Company A', '2024 – now', '#e0604f'),
  placeholder('company-b', 'Company B', '2022 – 2024', '#4f7ee0'),
  placeholder('company-c', 'Company C', '2020 – 2022', '#3fa66b'),
  placeholder('company-d', 'Company D', '2019 – 2020', '#9b5de5'),
]

/** The sign-off at the bottom of every letter. */
export const letterSignOff = { closing: 'With thanks,', signer: 'Yash' }
