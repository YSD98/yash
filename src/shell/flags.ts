/**
 * Debug flags read from the URL, for testing paths that are hard to reproduce:
 *   ?nowebgl   show the "browser not supported" popup
 *   ?lite      force lite mode        ?full  force full quality
 *   ?slow      throttle the engine download (about 15 KB/s)
 *   ?handheld  treat this device as a phone (test rotation in a desktop window)
 *   ?debug     show the debug overlay and the full-screen button on any device
 *   ?reducedmotion  behave as if the visitor asked for reduced motion (cross-fades)
 */
const params = new URLSearchParams(window.location.search)

export const flags = {
  noWebGL: params.has('nowebgl'),
  lite: params.has('lite'),
  full: params.has('full'),
  slow: params.has('slow'),
  handheld: params.has('handheld'),
  debug: params.has('debug'),
  reducedMotion: params.has('reducedmotion'),
} as const
