import { flags } from './flags'

export type UnsupportedReason = 'flag' | 'features' | 'webgl2' | 'crash' | 'context-lost'
export type SupportResult = { ok: true } | { ok: false; reason: UnsupportedReason }

/** Runs before anything heavy downloads: browser features first, then a real WebGL2 context. */
export function checkSupport(): SupportResult {
  if (flags.noWebGL) return { ok: false, reason: 'flag' }

  const hasFeatures =
    typeof fetch === 'function' &&
    typeof ReadableStream === 'function' &&
    typeof ResizeObserver === 'function' &&
    typeof IntersectionObserver === 'function' &&
    typeof AbortController === 'function'
  if (!hasFeatures) return { ok: false, reason: 'features' }

  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2')
    if (!gl) return { ok: false, reason: 'webgl2' }
    gl.getExtension('WEBGL_lose_context')?.loseContext() // free the test context straight away
    return { ok: true }
  } catch {
    return { ok: false, reason: 'webgl2' }
  }
}
