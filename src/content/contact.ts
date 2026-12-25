/**
 * Contact details shown on the tablet (plan §3.5). Email only: no phone number is
 * published. PLACEHOLDER values until Yash confirms them.
 */
export type ContactIcon = 'email' | 'linkedin' | 'github' | 'youtube' | 'itch' | 'artstation'

export interface ContactLink {
  id: string
  label: string
  url: string
  icon: ContactIcon
}

const EMAIL = 'hello@example.com' // PLACEHOLDER
const EMAIL_SUBJECT = 'Hello from your portfolio'

export const contact = {
  email: EMAIL,
  links: [
    {
      id: 'email',
      label: 'Email',
      url: `mailto:${EMAIL}?subject=${encodeURIComponent(EMAIL_SUBJECT)}`,
      icon: 'email',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/', // PLACEHOLDER
      icon: 'linkedin',
    },
    { id: 'github', label: 'GitHub', url: 'https://github.com/YSD98', icon: 'github' },
  ] satisfies ContactLink[] as ContactLink[],
  /** Credits for CC-BY assets, shown small on the tablet (plan §6.3). None yet. */
  credits: [] as string[],
}
