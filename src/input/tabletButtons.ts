import type { SectionId } from '../config/sections'

/**
 * The buttons on the contact tablet's screen, in order. The tablet's contact app
 * registers them (the list depends on the content and on whether the resume is
 * published); the navigator uses them so the keyboard and gamepad can press them.
 */
export interface TabletButton {
  id: string
  label: string
  /** A link opened in a new tab. */
  href?: string
  /** Or: a section to go to (closes the tablet). */
  goto?: SectionId
}

let buttons: readonly TabletButton[] = []

export function setTabletButtons(list: readonly TabletButton[]) {
  buttons = list
}

export const getTabletButtons = () => buttons
