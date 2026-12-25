import caveatSemibold from '../assets/fonts/caveat-semibold.woff'
import interRegular from '../assets/fonts/inter-regular.woff'
import interSemibold from '../assets/fonts/inter-semibold.woff'
import libreBaskerville from '../assets/fonts/libre-baskerville-regular.woff'
import spaceGroteskBold from '../assets/fonts/space-grotesk-bold.woff'
import spaceGroteskTypeface from '../assets/fonts/space-grotesk-bold.typeface.json?url'

/**
 * Fonts for the 3D text (plan §6.4). Built by scripts/build-fonts.mjs (WOFF, Latin only,
 * all OFL-licensed). The text renderer can't read WOFF2, hence the conversion.
 *
 * Only use characters these fonts contain (Latin, plus typographic punctuation such as
 * · – — ’ “ ” • …). A missing character would make the text renderer fetch a fallback font
 * from a CDN; icons such as arrows, ticks and triangles are drawn as meshes instead.
 */
export const fonts = {
  /** Body and UI text. */
  body: interRegular,
  /** Labels, buttons and emphasis. */
  bodyBold: interSemibold,
  /** Headings and signage. */
  display: spaceGroteskBold,
  /** The experience letters' body text. */
  serif: libreBaskerville,
  /** The letters' handwritten signature. */
  hand: caveatSemibold,
} as const

export type FontRole = keyof typeof fonts

/** The display font as a three.js typeface, for extruded 3D headings (drei <Text3D>). */
export const displayTypeface = spaceGroteskTypeface

/** Characters outside the bundled fonts' coverage (development warning only). */
export const UNSUPPORTED_CHARS =
  /[^\t\n\r\u0020-\u024f\u2000-\u206f\u20ac\u2122\u2191\u2193\u2212]/u
