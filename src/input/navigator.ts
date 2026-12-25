import { HOLO_CATEGORIES, SECTIONS, type HoloCategory, type SectionId } from '../config/sections'
import { aboutChoices } from '../content/about'
import { experience } from '../content/experience'
import { primaryLink, projects, slideCount } from '../content/projects'
import type { FrameFocus, HoloFocus, NavSnapshot } from '../state/nav'
import { getTabletButtons } from './tabletButtons'

export type Direction = 'up' | 'down' | 'left' | 'right'

/**
 * Abstract actions (plan §4.4). Input sources turn wheel, touch, keys, gamepad and pointer
 * input into these; the navigator decides what each one means where the visitor is.
 */
export type Action =
  | { type: 'next' | 'prev' | 'select' | 'back' | 'skip' }
  /** Arrow keys, D-pad and stick: some views use one axis for their own items. */
  | { type: 'direction'; dir: Direction }
  /** Number keys: a category in the hub, a frame on the wall, a question in About. */
  | { type: 'pick'; index: number }
  | { type: 'goto'; section: SectionId }
  /** A deep link typed into the address bar. */
  | { type: 'route'; snapshot: Partial<NavSnapshot> }
  // Pointer actions on specific objects:
  | { type: 'dive'; category: HoloCategory }
  | { type: 'focusFrame'; index: number }
  | { type: 'choose'; index: number }
  | { type: 'takeTablet' }
  /** Hover: moves the highlight in the current view. Never locked. */
  | { type: 'highlight'; index: number }

export interface NavResult {
  patch: Partial<NavSnapshot>
  /** Pause before the next input (ms), for changes that don't move the camera. */
  cooldown?: number
  /** A link to open in a new tab. */
  open?: string
}

/** Short pause after changing an item in place, so one wheel flick moves one item. */
const ITEM_COOLDOWN = 280

/** True for "forward" input (next, right, down), false for "back" input, null otherwise. */
function forwardOf(action: Action): boolean | null {
  if (action.type === 'next') return true
  if (action.type === 'prev') return false
  if (action.type === 'direction') return action.dir === 'right' || action.dir === 'down'
  return null
}

const openLink = (link: string | undefined): NavResult | null =>
  link ? { patch: {}, open: link } : null

/** Works out the new state for an action, or null when the action does nothing here. */
export function navigate(state: NavSnapshot, action: Action): NavResult | null {
  const result = interpret(state, action)
  // Arriving in a view starts its conversation afresh (About shows the greeting again).
  if (result?.patch.section && result.patch.section !== state.section) {
    result.patch.answer = null
  }
  return result
}

function interpret(state: NavSnapshot, action: Action): NavResult | null {
  if (action.type === 'goto') {
    if (state.section === action.section && !state.focus) return null
    return { patch: { section: action.section, focus: null } }
  }
  if (action.type === 'route') return { patch: { focus: null, ...action.snapshot } }

  const { focus } = state
  if (focus?.type === 'holo') return inHoloSpace(focus, action)
  if (focus?.type === 'frame') return inFrame(focus, action)
  if (focus?.type === 'tablet') return onTablet(state, action)
  return inSection(state, action)
}

/** The tablet in the visitor's hands: arrows move between its buttons, select presses one. */
function onTablet(state: NavSnapshot, action: Action): NavResult | null {
  if (action.type === 'back') return { patch: { focus: null } }
  const buttons = getTabletButtons()
  const move = (index: number): NavResult | null =>
    index >= 0 && index < buttons.length && index !== state.tabletIndex
      ? { patch: { tabletIndex: index } }
      : null
  if (action.type === 'direction') {
    return move(state.tabletIndex + (action.dir === 'down' || action.dir === 'right' ? 1 : -1))
  }
  if (action.type === 'highlight') return move(action.index)
  if (action.type === 'select') {
    const button = buttons[state.tabletIndex]
    if (button?.href) return { patch: {}, open: button.href }
    if (button?.goto) return { patch: { focus: null, section: button.goto } }
  }
  return null
}

/** Inside a hologram space: next/prev walk the items (and web slides); past either end, back to the hub. */
function inHoloSpace(focus: HoloFocus, action: Action): NavResult | null {
  const items = projects[focus.category]
  const categoryIndex = HOLO_CATEGORIES.indexOf(focus.category)
  const toHub = (hubIndex: number): NavResult => ({ patch: { focus: null, hubIndex } })
  const forward = forwardOf(action)

  if (forward === true) {
    if (focus.slide < slideCount(items[focus.index]) - 1) {
      return { patch: { focus: { ...focus, slide: focus.slide + 1 } }, cooldown: ITEM_COOLDOWN }
    }
    if (focus.index < items.length - 1) {
      return {
        patch: { focus: { ...focus, index: focus.index + 1, slide: 0 } },
        cooldown: ITEM_COOLDOWN,
      }
    }
    // Past the last item: back to the hub with the following category highlighted.
    return toHub((categoryIndex + 1) % HOLO_CATEGORIES.length)
  }
  if (forward === false) {
    if (focus.slide > 0) {
      return { patch: { focus: { ...focus, slide: focus.slide - 1 } }, cooldown: ITEM_COOLDOWN }
    }
    if (focus.index > 0) {
      const index = focus.index - 1
      const slide = slideCount(items[index]) - 1
      return { patch: { focus: { ...focus, index, slide } }, cooldown: ITEM_COOLDOWN }
    }
    return toHub(categoryIndex)
  }
  if (action.type === 'select') return openLink(primaryLink(items[focus.index]))
  if (action.type === 'back') return toHub(categoryIndex)
  return null
}

/** A focused experience frame: next/prev move to the neighbouring frame; past either end, back to the wall. */
function inFrame(focus: FrameFocus, action: Action): NavResult | null {
  const toWall: NavResult = { patch: { focus: null, frameIndex: focus.index } }
  const forward = forwardOf(action)
  if (forward !== null) {
    const index = focus.index + (forward ? 1 : -1)
    if (index < 0 || index >= experience.length) return toWall
    return { patch: { focus: { type: 'frame', index }, frameIndex: index } }
  }
  if (action.type === 'select') return openLink(experience[focus.index]?.link)
  if (action.type === 'back') return toWall
  return null
}

/** A section view with nothing focused. */
function inSection(state: NavSnapshot, action: Action): NavResult | null {
  const { section } = state
  const step = (delta: number): NavResult | null => {
    const index = SECTIONS.indexOf(section) + delta
    if (index < 0 || index >= SECTIONS.length) return null
    const patch: Partial<NavSnapshot> = { section: SECTIONS[index], focus: null }
    // Arriving in About from below starts at the last question, so ↑ walks back up the list.
    if (SECTIONS[index] === 'about') patch.choiceIndex = delta > 0 ? 0 : aboutChoices.length - 1
    return { patch }
  }

  switch (action.type) {
    case 'next':
      return step(1)
    case 'prev':
      return step(-1)
    case 'direction':
      return directionInSection(state, action.dir, step)
    case 'select':
      if (section === 'projects') return dive(HOLO_CATEGORIES[state.hubIndex])
      if (section === 'experience') return focusFrame(state.frameIndex)
      if (section === 'about') return choose(state, state.choiceIndex)
      if (section === 'contact') return takeTablet()
      return null
    case 'pick':
      if (section === 'projects') return dive(HOLO_CATEGORIES[action.index])
      if (section === 'experience') return focusFrame(action.index)
      if (section === 'about') return choose(state, action.index)
      return null
    case 'dive':
      return section === 'projects' ? dive(action.category) : null
    case 'focusFrame':
      return section === 'experience' ? focusFrame(action.index) : null
    case 'choose':
      return section === 'about' ? choose(state, action.index) : null
    case 'takeTablet':
      return section === 'contact' ? takeTablet() : null
    case 'highlight':
      return highlight(state, action.index)
    default:
      return null // back and skip do nothing in a plain section view
  }
}

/**
 * Arrow keys (and D-pad) in a section. Only up/down move between sections, like the wheel
 * and vertical swipes; left/right only move the highlight in the hub and on the wall.
 * About's questions are a vertical list, so up/down walk through them first and carry on
 * to the previous or next section past either end.
 */
function directionInSection(
  state: NavSnapshot,
  dir: Direction,
  step: (delta: number) => NavResult | null,
): NavResult | null {
  const delta = dir === 'right' || dir === 'down' ? 1 : -1
  if (dir === 'left' || dir === 'right') {
    if (state.section === 'projects') return highlight(state, state.hubIndex + delta)
    if (state.section === 'experience') return highlight(state, state.frameIndex + delta)
    return null
  }
  if (state.section === 'about') {
    const index = state.choiceIndex + delta
    if (index >= 0 && index < aboutChoices.length) return highlight(state, index)
  }
  return step(delta)
}

function dive(category: HoloCategory | undefined): NavResult | null {
  if (!category) return null
  return {
    patch: {
      focus: { type: 'holo', category, index: 0, slide: 0 },
      hubIndex: HOLO_CATEGORIES.indexOf(category),
    },
  }
}

function focusFrame(index: number): NavResult | null {
  if (index < 0 || index >= experience.length) return null
  return { patch: { focus: { type: 'frame', index }, frameIndex: index } }
}

const takeTablet = (): NavResult => ({ patch: { focus: { type: 'tablet' }, tabletIndex: 0 } })

function choose(state: NavSnapshot, index: number): NavResult | null {
  const choice = aboutChoices[index]
  if (!choice) return null
  const asked = state.asked.includes(choice.id) ? state.asked : [...state.asked, choice.id]
  if (choice.ends) {
    return { patch: { asked, choiceIndex: index, section: 'contact', focus: null } }
  }
  return { patch: { asked, choiceIndex: index, answer: choice.id }, cooldown: ITEM_COOLDOWN }
}

/** Moves the highlight of the current view to `index`, if it exists. */
function highlight(state: NavSnapshot, index: number): NavResult | null {
  const set = (key: 'hubIndex' | 'frameIndex' | 'choiceIndex', count: number): NavResult | null =>
    index >= 0 && index < count && index !== state[key] ? { patch: { [key]: index } } : null
  if (state.section === 'projects') return set('hubIndex', HOLO_CATEGORIES.length)
  if (state.section === 'experience') return set('frameIndex', experience.length)
  if (state.section === 'about') return set('choiceIndex', aboutChoices.length)
  return null
}
