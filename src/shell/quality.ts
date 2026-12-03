import { flags } from './flags'
import { createSignal } from './signal'

export type Quality = 'full' | 'lite'
export type QualityReason = 'default' | 'flag' | 'saved' | 'slow-connection' | 'user'

const QUALITY_STORAGE_KEY = 'office-quality'

type NetworkInformation = { saveData?: boolean; effectiveType?: string }

function connectionIsSlow(): boolean {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection
  if (!connection) return false // Safari and Firefox don't expose this; rely on measured speed
  return (
    connection.saveData === true || ['slow-2g', '2g', '3g'].includes(connection.effectiveType ?? '')
  )
}

function readSaved(): Quality | null {
  try {
    const saved = localStorage.getItem(QUALITY_STORAGE_KEY)
    return saved === 'lite' || saved === 'full' ? saved : null
  } catch {
    return null
  }
}

function initial(): { quality: Quality; reason: QualityReason } {
  if (flags.lite) return { quality: 'lite', reason: 'flag' }
  if (flags.full) return { quality: 'full', reason: 'flag' }
  const saved = readSaved()
  if (saved) return { quality: saved, reason: 'saved' }
  if (connectionIsSlow()) return { quality: 'lite', reason: 'slow-connection' }
  return { quality: 'full', reason: 'default' }
}

const start = initial()
export const qualitySignal = createSignal<Quality>(start.quality)
/** Why the starting quality was chosen; the loader explains an automatic switch to lite. */
export const initialQualityReason: QualityReason = start.reason

/** A choice made by the visitor is remembered for later visits. */
export function setQuality(quality: Quality) {
  try {
    localStorage.setItem(QUALITY_STORAGE_KEY, quality)
  } catch {
    // storage blocked; applies to this visit only
  }
  qualitySignal.set(quality)
}
