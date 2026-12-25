import type { WorldDefinition } from '../types'
import { officeLayout } from './anchors'
import { OfficeWorld } from './OfficeWorld'

/** "The Office" world, built in code (phase 5). Swap Component to change the environment. */
export const officeWorld: WorldDefinition = {
  ...officeLayout,
  Component: OfficeWorld,
}
