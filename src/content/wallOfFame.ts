/**
 * The supporting frames on the wall of fame, around the big experience frames (plan §3.3):
 * education, certifications, awards, talks and photos. PLACEHOLDER entries until Yash
 * supplies the real ones. Decorative frames have no text.
 */
export type FameKind = 'education' | 'certification' | 'award' | 'talk' | 'event' | 'decor'

export interface FameItem {
  kind: FameKind
  title: string
  /** One line: who, where or when. */
  caption?: string
  /** A photo or certificate scan (public/media/), shown inside the frame later. */
  image?: string
}

export const FAME_KIND_LABELS: Record<FameKind, string> = {
  education: 'Education',
  certification: 'Certification',
  award: 'Award',
  talk: 'Talk',
  event: 'Event',
  decor: '',
}

export const wallOfFame: FameItem[] = [
  { kind: 'education', title: 'Degree (placeholder)', caption: 'University · Year' },
  { kind: 'certification', title: 'Certification (placeholder)', caption: 'Issuer · Year' },
  { kind: 'award', title: 'Award (placeholder)', caption: 'Event · Year' },
  { kind: 'event', title: 'Hackathon (placeholder)', caption: 'City · Year' },
  { kind: 'talk', title: 'Talk (placeholder)', caption: 'Conference · Year' },
  { kind: 'decor', title: '' },
  { kind: 'certification', title: 'Certification (placeholder)', caption: 'Issuer · Year' },
  { kind: 'decor', title: '' },
  { kind: 'event', title: 'Team photo (placeholder)', caption: 'Year' },
  { kind: 'decor', title: '' },
  { kind: 'award', title: 'Award (placeholder)', caption: 'Event · Year' },
  { kind: 'decor', title: '' },
]
