import { CanvasTexture, SRGBColorSpace } from 'three'

/**
 * The two desk monitors' live screens (plan §3.1), drawn on canvases: scrolling code on
 * one, a turning wireframe headset ("XR preview") on the other. Decoration, not content.
 */

export interface LiveScreen {
  texture: CanvasTexture
  /** Redraws for time `t` (seconds). */
  draw: (t: number) => void
}

const W = 384
const H = 216

const CODE: [string, string][] = [
  ['k', 'using'],
  ['t', ' UnityEngine.XR;'],
  ['', ''],
  ['k', 'public class'],
  ['t', ' HandMenu : MonoBehaviour {'],
  ['c', '  // Opens when the palm faces the user'],
  ['k', '  void'],
  ['t', ' Update() {'],
  ['t', '    var palm = hand.GetPalmPose();'],
  ['k', '    if'],
  ['t', ' (Vector3.Dot(palm.up, head.forward) < -0.6f)'],
  ['t', '      menu.Show(palm.position);'],
  ['t', '  }'],
  ['t', '}'],
  ['', ''],
  ['k', 'export function'],
  ['t', ' Office() {'],
  ['k', '  const'],
  ['t', ' theme = useAppStore((s) => s.theme)'],
  ['k', '  return'],
  ['t', ' <World theme={theme} />'],
  ['t', '}'],
  ['', ''],
  ['c', '// shader: hologram scanlines'],
  ['k', 'float'],
  ['t', ' scan = sin(vUv.y * 120.0 + uTime * 4.0);'],
  ['t', 'gl_FragColor = vec4(color, 0.35 + scan * 0.1);'],
  ['', ''],
]

const COLOURS: Record<string, string> = { k: '#ff9a8b', t: '#d6deeb', c: '#6b7a90', '': '#d6deeb' }

function makeCanvas() {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return { canvas, g: canvas.getContext('2d') as CanvasRenderingContext2D, texture }
}

export function codeScreen(): LiveScreen {
  const { g, texture } = makeCanvas()
  // Lines that start with a keyword continue on the same line with the text after it.
  const lines: [string, string][][] = []
  for (let i = 0; i < CODE.length; i++) {
    const [kind, text] = CODE[i]
    if (kind === 'k' && CODE[i + 1]?.[0] === 't') {
      lines.push([CODE[i], CODE[i + 1]])
      i++
    } else lines.push([[kind, text]])
  }
  const lineH = 14
  return {
    texture,
    draw(t) {
      g.fillStyle = '#0f141c'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#161d28'
      g.fillRect(0, 0, 30, H)
      g.font = '11px ui-monospace, Menlo, Consolas, monospace'
      g.textBaseline = 'top'
      const scroll = (t * 18) % (lines.length * lineH)
      const first = Math.floor(scroll / lineH)
      for (let row = -1; row < H / lineH + 1; row++) {
        const index = (first + row + lines.length) % lines.length
        const y = row * lineH - (scroll % lineH) + 6
        g.fillStyle = '#3f4a5c'
        g.fillText(String(index + 1).padStart(2, ' '), 6, y)
        let x = 38
        for (const [kind, text] of lines[index]) {
          g.fillStyle = COLOURS[kind]
          g.fillText(text, x, y)
          x += g.measureText(text).width
        }
      }
      // Blinking cursor on the line being "typed".
      if (Math.floor(t * 2) % 2 === 0) {
        g.fillStyle = '#ff9a8b'
        g.fillRect(150, H * 0.55, 6, 12)
      }
      g.fillStyle = '#1b2230'
      g.fillRect(0, H - 14, W, 14)
      g.fillStyle = '#8a93a6'
      g.font = '9px ui-monospace, Menlo, Consolas, monospace'
      g.fillText('main  ·  HandMenu.cs  ·  UTF-8', 8, H - 11)
      texture.needsUpdate = true
    },
  }
}

/** A VR headset as a wireframe: a rounded box, two lenses and a strap. */
const HEADSET: [number, number, number][][] = (() => {
  const lines: [number, number, number][][] = []
  const w = 1
  const h = 0.55
  const d = 0.45
  const box: [number, number, number][] = [
    [-w, -h, -d],
    [w, -h, -d],
    [w, h, -d],
    [-w, h, -d],
    [-w, -h, d],
    [w, -h, d],
    [w, h, d],
    [-w, h, d],
  ]
  const edges = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ]
  for (const [a, b] of edges) lines.push([box[a], box[b]])
  for (const cx of [-0.5, 0.5]) {
    const ring: [number, number, number][] = []
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2
      ring.push([cx + Math.cos(a) * 0.32, Math.sin(a) * 0.32, d + 0.02])
    }
    lines.push(ring)
  }
  const strap: [number, number, number][] = []
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI
    strap.push([Math.cos(a) * 1.05, 0, -d - Math.sin(a) * 1.3])
  }
  lines.push(strap)
  return lines
})()

export function previewScreen(): LiveScreen {
  const { g, texture } = makeCanvas()
  return {
    texture,
    draw(t) {
      g.fillStyle = '#0b1020'
      g.fillRect(0, 0, W, H)
      // Perspective grid floor.
      g.strokeStyle = 'rgba(56,189,248,0.25)'
      g.lineWidth = 1
      for (let i = -8; i <= 8; i++) {
        g.beginPath()
        g.moveTo(W / 2 + i * 12, H * 0.62)
        g.lineTo(W / 2 + i * 60, H)
        g.stroke()
      }
      for (let j = 0; j < 6; j++) {
        const y = H * 0.62 + (H * 0.38 * (j * j)) / 25
        g.beginPath()
        g.moveTo(0, y)
        g.lineTo(W, y)
        g.stroke()
      }
      // The turning headset.
      const a = t * 0.8
      const tilt = 0.35
      const cos = Math.cos(a)
      const sin = Math.sin(a)
      const project = ([x, y, z]: [number, number, number]) => {
        const rx = x * cos + z * sin
        const rz = -x * sin + z * cos
        const ry = y * Math.cos(tilt) - rz * Math.sin(tilt)
        const depth = rz * Math.cos(tilt) + y * Math.sin(tilt) + 4
        const scale = 190 / depth
        return [W / 2 + rx * scale, H * 0.45 - ry * scale] as const
      }
      g.strokeStyle = '#7dd3fc'
      g.lineWidth = 1.5
      for (const line of HEADSET) {
        g.beginPath()
        line.forEach((point, i) => {
          const [x, y] = project(point)
          if (i === 0) g.moveTo(x, y)
          else g.lineTo(x, y)
        })
        g.stroke()
      }
      g.fillStyle = '#7dd3fc'
      g.font = 'bold 11px system-ui, sans-serif'
      g.textBaseline = 'top'
      g.fillText('XR PREVIEW', 10, 10)
      g.fillStyle = '#4b5a75'
      g.font = '10px system-ui, sans-serif'
      g.fillText(`${(72 + Math.sin(t) * 0.4).toFixed(1)} fps  ·  stereo`, 10, 26)
      texture.needsUpdate = true
    },
  }
}
