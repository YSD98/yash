import { profile } from './profile'

/**
 * The About view's "Ask me anything" dialogue (plan §3.4). PLACEHOLDER wording until
 * Yash writes the final questions and answers. Phase 8 adds the typewriter, paging,
 * emotes, follow-up questions and hobby props; the fields are already here.
 */
export type Emote = 'laugh' | 'shrug' | 'think' | 'excited'

export interface DialogueChoice {
  id: string
  question: string
  /** The answer, one speech-bubble page per entry. */
  answerPages: string[]
  /** The avatar's emote while answering (phase 6). */
  emote?: Emote
  /** Show the skill icons in the callout. */
  showSkills?: boolean
  /** Show the hobby props on the coffee table. */
  showHobbies?: boolean
  /** Questions unlocked by this answer (phase 8). */
  followUps?: DialogueChoice[]
  /** Choosing it ends the conversation and moves the tour on to Contact. */
  ends?: boolean
}

/** What the avatar says before the first question. */
export const aboutGreeting = 'Hey! Grab a seat. Ask me anything.'

export const aboutChoices: DialogueChoice[] = [
  {
    id: 'yourself',
    question: 'Tell me about yourself',
    answerPages: [
      `${profile.bio} Based in ${profile.location}; I speak ${profile.languages.join(' and ')}.`,
    ],
  },
  {
    id: 'skills',
    question: 'What are your skills?',
    answerPages: [
      'Placeholder answer: XR with Unity and OpenXR, gameplay and shaders, and the web with React and three.js.',
    ],
    showSkills: true,
    emote: 'excited',
  },
  {
    id: 'drives',
    question: 'What drives you?',
    answerPages: ['Placeholder answer: how Yash got into XR and games, and what keeps it fun.'],
    emote: 'think',
  },
  {
    id: 'outside',
    question: 'What do you do outside work?',
    answerPages: ['Placeholder answer: hobbies and interests away from the keyboard.'],
    showHobbies: true,
    emote: 'laugh',
  },
  {
    id: 'bye',
    question: "Thanks, that's all",
    answerPages: ['Thanks for stopping by! Let me walk you out.'],
    ends: true,
  },
]

/** All skills, grouped, for the skills answer and the A11y mirror. */
export const skillGroups = Object.entries(profile.skills) as [string, readonly string[]][]
