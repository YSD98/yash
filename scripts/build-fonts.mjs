// Builds the fonts used by the 3D text (run by hand: `npm run fonts`; the output is committed).
//
// - The 3D text renderer (troika, through drei <Text>) reads WOFF or TTF, but not WOFF2,
//   and @fontsource only ships WOFF2. So each font is decompressed (wawoff2) and re-wrapped
//   as a WOFF (zlib per table) in src/assets/fonts/.
// - Extruded 3D headings (drei <Text3D>) need a three.js "typeface" JSON: made here from
//   the display font with opentype.js (the same format facetype.js writes).
//
// All fonts are OFL-licensed (Google Fonts via @fontsource), Latin subset only.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateSync } from 'node:zlib'
import opentype from 'opentype.js'
import wawoff2 from 'wawoff2'

const require = createRequire(import.meta.url)
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = resolve(root, 'src/assets/fonts')
mkdirSync(outDir, { recursive: true })

/** [package, weight, output name] */
const FONTS = [
  ['inter', 400, 'inter-regular'],
  ['inter', 600, 'inter-semibold'],
  ['space-grotesk', 700, 'space-grotesk-bold'],
  ['libre-baskerville', 400, 'libre-baskerville-regular'],
  ['caveat', 600, 'caveat-semibold'],
]
/** The display font also becomes a typeface JSON for extruded text. */
const TYPEFACE = 'space-grotesk-bold'
/** Characters kept in the typeface JSON (printable ASCII plus a few typographic ones). */
const TYPEFACE_CHARS =
  Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + '·–—’“”•…é'

/** Wraps a TrueType/OpenType font (sfnt) as WOFF 1.0, compressing each table with zlib. */
function sfntToWoff(sfnt) {
  const view = new DataView(sfnt.buffer, sfnt.byteOffset, sfnt.byteLength)
  const flavor = view.getUint32(0)
  const numTables = view.getUint16(4)
  const tables = []
  for (let i = 0; i < numTables; i++) {
    const at = 12 + i * 16
    const tag = view.getUint32(at)
    const checksum = view.getUint32(at + 4)
    const offset = view.getUint32(at + 8)
    const length = view.getUint32(at + 12)
    const data = sfnt.subarray(offset, offset + length)
    const packed = deflateSync(data, { level: 9 })
    tables.push({ tag, checksum, length, data: packed.length < length ? packed : data })
  }
  const pad4 = (n) => (n + 3) & ~3
  const headerSize = 44 + numTables * 20
  const total = tables.reduce((sum, t) => sum + pad4(t.data.length), headerSize)
  const out = Buffer.alloc(total)
  const sfntSize = tables.reduce((sum, t) => sum + pad4(t.length), 12 + numTables * 16)
  out.writeUInt32BE(0x774f4646, 0) // 'wOFF'
  out.writeUInt32BE(flavor, 4)
  out.writeUInt32BE(total, 8)
  out.writeUInt16BE(numTables, 12)
  out.writeUInt16BE(0, 14)
  out.writeUInt32BE(sfntSize, 16)
  out.writeUInt16BE(1, 20) // version 1.0
  out.writeUInt16BE(0, 22)
  // metadata and private blocks: none (offsets and lengths stay 0)
  let offset = headerSize
  tables.forEach((table, i) => {
    const at = 44 + i * 20
    out.writeUInt32BE(table.tag, at)
    out.writeUInt32BE(offset, at + 4)
    out.writeUInt32BE(table.data.length, at + 8)
    out.writeUInt32BE(table.length, at + 12)
    out.writeUInt32BE(table.checksum, at + 16)
    Buffer.from(table.data).copy(out, offset)
    offset += pad4(table.data.length)
  })
  return out
}

/** A three.js typeface JSON (as written by facetype.js), with 1 unit = 1 em / 1000. */
function toTypeface(font, chars) {
  const scale = 1000 / font.unitsPerEm
  const r = (n) => Math.round(n * scale)
  const glyphs = {}
  for (const char of chars) {
    const glyph = font.charToGlyph(char)
    if (!glyph || (glyph.index === 0 && char !== ' ')) continue
    let outline = ''
    for (const c of glyph.path.commands) {
      const type = c.type === 'C' ? 'b' : c.type.toLowerCase()
      if (type === 'z') continue
      outline += `${type} `
      if (c.x !== undefined) outline += `${r(c.x)} ${r(c.y)} `
      if (c.x1 !== undefined) outline += `${r(c.x1)} ${r(c.y1)} `
      if (c.x2 !== undefined) outline += `${r(c.x2)} ${r(c.y2)} `
    }
    const box = glyph.getBoundingBox()
    glyphs[char] = { ha: r(glyph.advanceWidth), x_min: r(box.x1), x_max: r(box.x2), o: outline }
  }
  const head = font.tables.head
  const post = font.tables.post
  return {
    glyphs,
    familyName: font.names.fontFamily?.en ?? 'Display',
    ascender: r(font.ascender),
    descender: r(font.descender),
    underlinePosition: r(post.underlinePosition),
    underlineThickness: r(post.underlineThickness),
    boundingBox: { xMin: r(head.xMin), yMin: r(head.yMin), xMax: r(head.xMax), yMax: r(head.yMax) },
    resolution: 1000,
    original_font_information: { copyright: 'SIL Open Font License 1.1 (see @fontsource)' },
  }
}

for (const [pkg, weight, name] of FONTS) {
  const file = require.resolve(`@fontsource/${pkg}/files/${pkg}-latin-${weight}-normal.woff2`)
  const ttf = Buffer.from(await wawoff2.decompress(readFileSync(file)))
  const woff = sfntToWoff(ttf)
  writeFileSync(resolve(outDir, `${name}.woff`), woff)
  console.log(`${name}.woff  ${(woff.length / 1024).toFixed(1)} KB`)

  if (name === TYPEFACE) {
    const font = opentype.parse(ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength))
    const json = JSON.stringify(toTypeface(font, TYPEFACE_CHARS))
    writeFileSync(resolve(outDir, `${name}.typeface.json`), json)
    console.log(`${name}.typeface.json  ${(json.length / 1024).toFixed(1)} KB`)
  }
}
