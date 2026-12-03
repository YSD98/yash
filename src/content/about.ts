/**
 * The About view's questions (plan §3.4). PLACEHOLDER: Yash writes the final wording and
 * answers. Phase 8 turns this into the full dialogue tree (answer pages, emotes, follow-ups).
 */
export interface DialogueChoice {
  id: string
  question: string
  /** Choosing it ends the conversation and moves the tour on to Contact. */
  ends?: boolean
}

export const aboutChoices: DialogueChoice[] = [
  { id: 'yourself', question: 'Tell me about yourself' },
  { id: 'skills', question: 'What are your skills?' },
  { id: 'drives', question: 'What drives you?' },
  { id: 'outside', question: 'What do you do outside work?' },
  { id: 'bye', question: "Thanks, that's all", ends: true },
]
