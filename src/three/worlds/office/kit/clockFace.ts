import { CanvasTexture } from 'three'

/**
 * The digital wall clock's readout (plan §3.1): time in seven-segment digits, drawn in code,
 * and the day and date below, in the visitor's own locale and time zone. White on black:
 * the material's LED colour tints it. Unlit segments stay faintly visible, like a real LED.
 * The canvas uses the system font for the date, so any language's script displays.
 */

export const CLOCK_CANVAS: [number, number] = [1024, 292]

// a, b, c, d, e, f, g: top, top right, bottom right, bottom, bottom left, top left, middle.
const DIGITS: Record<string, string> = {
  '0': 'abcdef',
  '1': 'bc',
  '2': 'abged',
  '3': 'abgcd',
  '4': 'fgbc',
  '5': 'afgcd',
  '6': 'afgedc',
  '7': 'abc',
  '8': 'abcdefg',
  '9': 'abcdfg',
  ' ': '',
}

const ON = '#ffffff'
const OFF = 'rgba(255,255,255,0.09)'
const SLANT = 0.08

function segment(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  t: number,
  vertical: boolean,
) {
  const h = t / 2
  g.beginPath()
  if (vertical) {
    g.moveTo(x, y)
    g.lineTo(x + h, y + h)
    g.lineTo(x + h, y + length - h)
    g.lineTo(x, y + length)
    g.lineTo(x - h, y + length - h)
    g.lineTo(x - h, y + h)
  } else {
    g.moveTo(x, y)
    g.lineTo(x + h, y - h)
    g.lineTo(x + length - h, y - h)
    g.lineTo(x + length, y)
    g.lineTo(x + length - h, y + h)
    g.lineTo(x + h, y + h)
  }
  g.closePath()
  g.fill()
}

function digit(
  g: CanvasRenderingContext2D,
  char: string,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const lit = DIGITS[char] ?? ''
  const t = w * 0.17
  const gap = t * 0.25
  const half = h / 2
  const draw = (name: string, sx: number, sy: number, length: number, vertical: boolean) => {
    g.fillStyle = lit.includes(name) ? ON : OFF
    segment(g, sx, sy, length, t, vertical)
  }
  draw('a', x + gap, y, w - gap * 2, false)
  draw('g', x + gap, y + half, w - gap * 2, false)
  draw('d', x + gap, y + h, w - gap * 2, false)
  draw('f', x, y + gap, half - gap * 2, true)
  draw('b', x + w, y + gap, half - gap * 2, true)
  draw('e', x, y + half + gap, half - gap * 2, true)
  draw('c', x + w, y + half + gap, half - gap * 2, true)
}

let timeFormat: Intl.DateTimeFormat | null = null
let dateFormat: Intl.DateTimeFormat | null = null

function formats() {
  // The visitor's own locale and time zone; digits are always Latin (seven segments).
  timeFormat ??= new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    numberingSystem: 'latn',
  })
  dateFormat ??= new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  return { time: timeFormat, date: dateFormat }
}

/** "09:41:07" (or " 9:41:07") and the day period ("PM") if the locale uses one. */
export function timeParts(now: Date) {
  const parts = formats().time.formatToParts(now)
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? ''
  const hour = get('hour').replace(/\D/g, '').padStart(2, ' ').slice(-2)
  const minute = get('minute').replace(/\D/g, '').padStart(2, '0').slice(-2)
  const second = get('second').replace(/\D/g, '').padStart(2, '0').slice(-2)
  return { digits: `${hour}:${minute}:${second}`, period: get('dayPeriod') }
}

export function drawClock(canvas: HTMLCanvasElement, texture: CanvasTexture, now: Date) {
  const g = canvas.getContext('2d')
  if (!g) return
  const [W, H] = CLOCK_CANVAS
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)

  const { digits, period } = timeParts(now)
  const dw = 88
  const dh = 150
  const spacing = 26
  const colon = 34
  g.font = '600 46px system-ui, "Segoe UI", sans-serif'
  const periodWidth = period ? g.measureText(period).width + 22 : 0
  let width = 0
  for (const ch of digits) width += ch === ':' ? colon : dw + spacing
  width += periodWidth
  let x = (W - width) / 2
  const y = 24
  // A slight italic slant, like most LED clocks.
  g.setTransform(1, 0, -SLANT, 1, SLANT * (y + dh), 0)
  for (const ch of digits) {
    if (ch === ':') {
      g.fillStyle = now.getMilliseconds() < 500 ? ON : OFF
      for (const cy of [y + dh * 0.3, y + dh * 0.72]) {
        g.fillRect(x + colon / 2 - 7, cy - 7, 14, 14)
      }
      x += colon
    } else {
      digit(g, ch, x + spacing / 2, y, dw, dh)
      x += dw + spacing
    }
  }
  g.setTransform(1, 0, 0, 1, 0, 0)
  if (period) {
    g.fillStyle = ON
    g.textBaseline = 'alphabetic'
    g.fillText(period, x + 14, y + dh)
  }

  g.font = '500 40px system-ui, "Segoe UI", sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = 'rgba(255,255,255,0.85)'
  let date = formats().date.format(now)
  while (g.measureText(date).width > W - 40 && date.length > 4) date = date.slice(0, -2)
  g.fillText(date, W / 2, H - 46)
  g.textAlign = 'start'
  texture.needsUpdate = true
}
