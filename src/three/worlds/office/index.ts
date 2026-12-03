import type { WorldDefinition } from '../types'
import { officeLayout } from './anchors'
import { OfficeGreybox } from './OfficeGreybox'

/** "The Office" world. Phase 5 swaps the greybox component for the Blender office. */
export const officeWorld: WorldDefinition = {
  ...officeLayout,
  Component: OfficeGreybox,
}
