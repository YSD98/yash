import {
  Color,
  type HemisphereLight,
  type Light,
  type Material,
  type Mesh,
  type Object3D,
  type Scene,
} from 'three'

/**
 * Animated light/dark changes (plan §4.6), done "FLIP" style so that no component has to
 * know about the animation:
 *
 * 1. When the theme signal fires, and before React has rendered the new theme, record the
 *    colours and strengths of every material, light and text in the scene and the HUD.
 * 2. React renders the new theme once, as normal: every component simply uses the values
 *    for the current theme.
 * 3. Straight after that commit, record them again, put everything that changed back to its
 *    old value, and blend old → new over BLEND_SECONDS in the frame loop.
 *
 * So React renders once per toggle, never per frame, and anything that renders per-theme
 * props blends for free, including a future world. Two things to avoid in themed objects:
 * theme values passed through `args` (the object is rebuilt, so it pops instead of
 * blending) and mounting different objects per theme (they appear at once).
 * A mesh that sets its own material values every frame (a pulse, a fade) can set
 * `userData.noBlend` so the blend leaves its material alone.
 */

export const BLEND_SECONDS = 0.8

type Value = Color | number
type Snapshot = Map<object, Map<string, Value>>
type Target = Record<string, unknown>

interface Track {
  target: Target
  key: string
  from: Value
  to: Value
  /** Text keeps its colour on the mesh (troika), as a CSS string: blend through a Color. */
  text?: { raw: unknown; current: Color }
}

/** The scene graphs to watch: the main scene and the HUD's portal scene. */
const scopes = new Set<Object3D>()

export function addBlendScope(root: Object3D): () => void {
  scopes.add(root)
  return () => {
    scopes.delete(root)
  }
}

interface TextMesh extends Object3D {
  color: Color | string | number | null | undefined
}

function isText(object: Object3D): object is TextMesh {
  const material = (object as Partial<Mesh>).material as { isTroikaTextMaterial?: boolean }
  return Boolean(material?.isTroikaTextMaterial)
}

function record(snapshot: Snapshot, target: object, key: string, value: unknown) {
  if (!(value instanceof Color) && typeof value !== 'number') return
  let props = snapshot.get(target)
  if (!props) snapshot.set(target, (props = new Map()))
  props.set(key, value instanceof Color ? value.clone() : value)
}

function recordMaterial(snapshot: Snapshot, material: Material) {
  const m = material as unknown as Target
  record(snapshot, material, 'color', m.color)
  record(snapshot, material, 'emissive', m.emissive)
  record(snapshot, material, 'emissiveIntensity', m.emissiveIntensity)
  record(snapshot, material, 'opacity', m.opacity)
}

function capture(): Snapshot {
  const snapshot: Snapshot = new Map()
  const seen = new Set<Material>()
  for (const root of scopes) {
    root.traverse((object) => {
      if (isText(object)) {
        // Its material is derived from the mesh's `color` on every frame: watch the mesh.
        if (object.color != null) record(snapshot, object, 'color', new Color(object.color))
        return
      }
      if ((object as Light).isLight) {
        const light = object as Light & Partial<HemisphereLight>
        record(snapshot, light, 'color', light.color)
        record(snapshot, light, 'intensity', light.intensity)
        record(snapshot, light, 'groundColor', light.groundColor)
      }
      const material = (object as Partial<Mesh>).material
      // Objects that animate their own material every frame opt out (userData.noBlend).
      if (material && !object.userData.noBlend) {
        for (const m of Array.isArray(material) ? material : [material]) {
          if (seen.has(m)) continue
          seen.add(m)
          recordMaterial(snapshot, m)
        }
      }
    })
    const scene = root as Scene
    if (scene.isScene) record(snapshot, scene, 'background', scene.background)
  }
  return snapshot
}

const same = (a: Value, b: Value) =>
  typeof a === 'number' ? a === b : b instanceof Color && a.equals(b)

let before: Snapshot | null = null
let tracks: Track[] = []
let progress = 1

/** Ease in and out, so the change starts and settles softly. */
const ease = (t: number) => t * t * (3 - 2 * t)

function apply(t: number) {
  for (const track of tracks) {
    const { target, key, from, to } = track
    if (typeof from === 'number') {
      target[key] = from + ((to as number) - from) * t
    } else if (track.text) {
      track.text.current.lerpColors(from, to as Color, t)
      target.color = track.text.current
    } else {
      const color = target[key]
      if (color instanceof Color) color.lerpColors(from, to as Color, t)
    }
  }
}

/** Step 1: call when the theme is about to change (before React renders it). */
export function captureBefore() {
  before = capture()
}

/** Step 3: call right after the new theme was committed. Starts the blend. */
export function startBlend() {
  if (!before) return
  const after = capture()
  const next: Track[] = []
  for (const [target, props] of after) {
    const old = before.get(target)
    if (!old) continue // new since the toggle: it simply appears in the new theme
    for (const [key, to] of props) {
      const from = old.get(key)
      if (from === undefined || same(from, to)) continue
      const track: Track = { target: target as Target, key, from, to }
      if (isText(target as Object3D)) {
        track.text = { raw: (target as TextMesh).color, current: new Color() }
      }
      next.push(track)
    }
  }
  before = null
  // A blend still running is simply replaced: its in-between values were recorded as `from`.
  tracks = next
  progress = 0
  apply(0)
}

/** Step 4: advance the blend; call every frame. Returns true while a blend is running. */
export function stepBlend(delta: number): boolean {
  if (progress >= 1) return false
  progress = Math.min(1, progress + delta / BLEND_SECONDS)
  apply(ease(progress))
  if (progress >= 1) {
    // Hand text back its own colour value, so later renders compare against it again.
    for (const track of tracks) if (track.text) track.target.color = track.text.raw
    tracks = []
  }
  return true
}
