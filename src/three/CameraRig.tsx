import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { gsap } from 'gsap'
import { easing } from 'maath'
import { CatmullRomCurve3, MathUtils, Vector3, type PerspectiveCamera } from 'three'
import { activeWorld } from '../config/activeWorld'
import type { HoloCategory } from '../config/sections'
import { experience } from '../content/experience'
import { setIntroSkipper } from '../input/actions'
import { deviceSignal } from '../shell/device'
import { reducedMotionSignal } from '../shell/motion'
import { useNavStore, type NavSnapshot } from '../state/nav'
import { useAppStore } from '../state/store'
import { FIT_PAD_X, FIT_PAD_Y, holoFitBox } from './holoSpaces/layout'
import { rigState } from './rigState'
import type { CameraPose } from './worlds/types'

/** Vertical field of view on wide screens; narrower screens get a wider one (same width). */
const BASE_FOV = 50
const WIDE_ASPECT = 1.6
const MAX_FOV = 80
/** Input stays locked this long after a camera move ends (plan §4.4). */
const COOLDOWN_MS = 300
/** How far the idle parallax moves the camera (metres). */
const PARALLAX = 0.12
/** Room beside a focused experience frame for its 3D logo (metres, on the viewer's right). */
const LOGO_SPACE = 0.36
const VISITED_KEY = 'office-visited'

/** The current screen shape and field of view; poses that frame an area depend on them. */
const viewport = {
  aspect: deviceSignal.get().width / Math.max(1, deviceSignal.get().height),
}

/** Narrow screens (tablets in portrait) keep the same horizontal view by widening the FOV. */
function fovFor(aspect: number): number {
  if (aspect >= WIDE_ASPECT) return BASE_FOV
  const half = Math.tan(MathUtils.degToRad(BASE_FOV / 2)) * (WIDE_ASPECT / aspect)
  return Math.min(MAX_FOV, MathUtils.radToDeg(2 * Math.atan(half)))
}

/** How far from an area of this size the camera must be to show all of it. */
function fitDistance(width: number, height: number, padX = FIT_PAD_X, padY = FIT_PAD_Y): number {
  const { aspect } = viewport
  const halfTan = Math.tan(MathUtils.degToRad(fovFor(aspect) / 2))
  return Math.max((height * padY) / (2 * halfTan), (width * padX) / (2 * halfTan * aspect))
}

interface Pose {
  position: Vector3
  target: Vector3
}
type Realm = HoloCategory | 'office'
type Spot = Pick<NavSnapshot, 'section' | 'focus'>

const toPose = (pose: CameraPose): Pose => ({
  position: new Vector3(...pose.position),
  target: new Vector3(...pose.target),
})

/** The camera pose for a place in the tour. Framed areas fit the current screen shape. */
function poseFor({ section, focus }: Spot): Pose {
  if (focus?.type === 'holo') {
    // Look straight at the space's content, close enough to fill the screen.
    const box = holoFitBox(focus.category, viewport.aspect)
    const target = new Vector3(...activeWorld.holoSpaces[focus.category].origin).add(
      new Vector3(...box.center),
    )
    return { position: target.clone().setZ(target.z + fitDistance(box.width, box.height)), target }
  }
  if (focus?.type === 'tablet') return toPose(activeWorld.tablet.focus)
  if (focus?.type === 'frame') {
    const slot = activeWorld.experienceFrames(experience.length)[focus.index]
    if (slot) {
      // Frame the letter, its nameplate and the logo floating on the viewer's right.
      const [w, h] = slot.size
      const normal = new Vector3(...slot.normal)
      const right = new Vector3(normal.z, 0, -normal.x)
      // Phones have little height to spare: the letter gets as much of it as the HUD allows,
      // sitting a little low to clear the counter at the top (nothing is kept for the nameplate).
      const handheld = deviceSignal.get().deviceClass === 'handheld'
      const target = new Vector3(...slot.position)
        .addScaledVector(right, LOGO_SPACE / 2)
        .add(new Vector3(0, handheld ? 0.05 : -0.08, 0))
      const distance = handheld
        ? fitDistance(w + 0.08 + LOGO_SPACE, h + 0.12, 1.08, 1.2)
        : fitDistance(w + 0.12 + LOGO_SPACE, h + 0.4)
      return { position: target.clone().addScaledVector(normal, distance), target }
    }
  }
  const anchor = activeWorld.anchors[section]
  const pose = toPose(anchor.camera)
  if (anchor.fit) {
    // Slide along the line of sight until the area fits (within reason).
    const authored = pose.position.distanceTo(pose.target)
    const distance = MathUtils.clamp(
      fitDistance(anchor.fit.width, anchor.fit.height),
      authored * 0.6,
      authored * 1.6,
    )
    const back = pose.position.clone().sub(pose.target).setLength(distance)
    pose.position.copy(pose.target).add(back)
  }
  return pose
}

/** Places that share a camera pose share a key; the camera only moves when the key changes. */
function cameraKey({ section, focus }: Spot): string {
  if (focus?.type === 'holo') return `holo:${focus.category}`
  if (focus?.type === 'frame') return `frame:${focus.index}`
  if (focus?.type === 'tablet') return 'tablet'
  return `section:${section}`
}

const realmOf = ({ focus }: Spot): Realm => (focus?.type === 'holo' ? focus.category : 'office')

/** Just in front of a hologram icon: where a dive cuts into the space, and where surfacing starts. */
function nearIcon(category: HoloCategory): Pose {
  const target = new Vector3(...activeWorld.hubIcons[category])
  const hub = new Vector3(...activeWorld.anchors.projects.camera.position)
  return { position: target.clone().add(hub.sub(target).setLength(0.35)), target }
}

/**
 * A tween that moves `pose` to `to`, along a curve lifted by `lift` metres at its middle
 * (so moves pass over the furniture). The start is read when the tween starts, so it
 * works after a cut in the same timeline.
 */
function travel(pose: Pose, to: Pose, duration: number, ease: string, lift = 0) {
  const from: Pose = { position: new Vector3(), target: new Vector3() }
  const control = new Vector3()
  const progress = { t: 0 }
  return gsap.to(progress, {
    t: 1,
    duration,
    ease,
    onStart: () => {
      from.position.copy(pose.position)
      from.target.copy(pose.target)
      control.lerpVectors(from.position, to.position, 0.5)
      control.y += lift
    },
    onUpdate: () => {
      const t = progress.t
      const u = 1 - t
      pose.position
        .set(0, 0, 0)
        .addScaledVector(from.position, u * u)
        .addScaledVector(control, 2 * u * t)
        .addScaledVector(to.position, t * t)
      pose.target.lerpVectors(from.target, to.target, t)
    },
  })
}

let active: gsap.core.Timeline | null = null

function settle() {
  active = null
  useNavStore.setState({ busy: false, cooldownUntil: performance.now() + COOLDOWN_MS })
}

function cut(pose: Pose, to: Pose, realm: Realm) {
  pose.position.copy(to.position)
  pose.target.copy(to.target)
  useNavStore.setState({ space: realm === 'office' ? null : realm })
}

/** Moves the camera between two places in the tour (plan §4.4). */
function moveCamera(pose: Pose, previous: Spot, next: Spot) {
  active?.kill()
  const to = poseFor(next)
  const fromRealm = realmOf(previous)
  const toRealm = realmOf(next)
  const reduced = reducedMotionSignal.get()
  useNavStore.setState({ busy: true })
  const timeline = gsap.timeline({ onComplete: settle })
  active = timeline

  if (reduced || fromRealm !== toRealm) {
    // Cross-fade with a cut: entering or leaving a hologram space, or reduced motion.
    const diving = !reduced && fromRealm === 'office' && previous.section === 'projects'
    const surfacing =
      !reduced &&
      fromRealm !== 'office' &&
      toRealm === 'office' &&
      next.section === 'projects' &&
      !next.focus
    if (diving && toRealm !== 'office') {
      // Fly into the chosen icon; the screen whites out as the camera reaches it.
      timeline.add(travel(pose, nearIcon(toRealm), 0.65, 'power2.in'), 0)
      timeline.to(rigState, { fade: 1, duration: 0.25, ease: 'power1.in' }, 0.4)
    } else {
      timeline.to(rigState, { fade: 1, duration: reduced ? 0.2 : 0.25, ease: 'power1.in' })
    }
    timeline.call(() => cut(pose, surfacing ? nearIcon(fromRealm as HoloCategory) : to, toRealm))
    timeline.to(rigState, { fade: 0, duration: 0.35, ease: 'power1.out' })
    // Surfacing: back out of the icon to the hub view, the dive in reverse.
    if (surfacing) timeline.add(travel(pose, to, 0.8, 'power2.out'), '<')
    return
  }

  if (rigState.fade > 0) timeline.to(rigState, { fade: 0, duration: 0.2 }, 0)
  if (previous.focus || next.focus) {
    // Focus moves (a frame, the tablet) are short and straight.
    timeline.add(travel(pose, to, 0.9, 'power2.inOut'), 0)
    return
  }
  const distance = pose.position.distanceTo(to.position)
  const duration = MathUtils.clamp(1.1 + distance * 0.09, 1.4, 2.0)
  timeline.add(travel(pose, to, duration, 'power3.inOut', 0.25 + distance * 0.06), 0)
}

/** The door intro (plan §3.0): the door opens and the camera glides in to the first view. */
function playIntro(pose: Pose) {
  const nav = useNavStore.getState()
  const realm = realmOf(nav)
  const end = poseFor(nav)
  // A deep link into a hologram space first flies to the hub, then cuts into the space.
  const officeEnd = realm === 'office' ? end : poseFor({ section: nav.section, focus: null })
  const reduced = reducedMotionSignal.get()
  let visited = false
  try {
    visited = localStorage.getItem(VISITED_KEY) === '1'
  } catch {
    // storage blocked: play the full intro
  }

  useNavStore.setState({ mode: 'intro', busy: true })
  const timeline = gsap.timeline({
    onComplete: () => {
      setIntroSkipper(null)
      try {
        localStorage.setItem(VISITED_KEY, '1')
      } catch {
        // not important
      }
      useNavStore.setState({ mode: 'tour' })
      settle()
    },
  })
  active = timeline

  if (reduced) {
    timeline.to(rigState, { fade: 1, duration: 0.2 })
    timeline.call(() => {
      rigState.doorOpen = 1
      cut(pose, end, realm)
    })
    timeline.to(rigState, { fade: 0, duration: 0.35 })
  } else {
    // Repeat visits play a shorter version.
    const points = [
      pose.position.clone(),
      ...activeWorld.intro.through.map((point) => new Vector3(...point)),
      officeEnd.position.clone(),
    ]
    const curve = new CatmullRomCurve3(points, false, 'centripetal')
    const startTarget = pose.target.clone()
    const progress = { t: 0 }
    timeline.to(rigState, { doorOpen: 1, duration: visited ? 0.7 : 1.2, ease: 'power2.inOut' }, 0)
    timeline.to(
      progress,
      {
        t: 1,
        duration: visited ? 2.0 : 3.4,
        ease: 'power2.inOut',
        onUpdate: () => {
          curve.getPoint(progress.t, pose.position)
          // Look down the corridor first, then turn towards the first view.
          const turn = MathUtils.smootherstep(progress.t, 0.25, 0.9)
          pose.target.lerpVectors(startTarget, officeEnd.target, turn)
        },
      },
      visited ? 0.3 : 0.75,
    )
    if (realm !== 'office') {
      timeline.to(rigState, { fade: 1, duration: 0.25 })
      timeline.call(() => cut(pose, end, realm))
      timeline.to(rigState, { fade: 0, duration: 0.35 })
    }
  }
  // Any input jumps to the end of the intro.
  setIntroSkipper(() => timeline.progress(1))
}

/**
 * Drives the camera: the door intro, then a move whenever the tour's place changes,
 * plus a small idle parallax that follows the pointer. Poses come from the active
 * world's anchors, so a new world needs no changes here.
 */
export function CameraRig() {
  const entered = useAppStore((state) => state.entered)
  const isCoarsePointer = useAppStore((state) => state.device.isCoarsePointer)
  const pose = useRef<Pose | null>(null)
  const parallax = useRef(new Vector3())
  if (pose.current === null) {
    // Behind the loader the camera waits in the corridor; after a hot reload it resumes in place.
    const nav = useNavStore.getState()
    pose.current = nav.mode === 'waiting' ? toPose(activeWorld.intro.start) : poseFor(nav)
  }

  useEffect(() => {
    if (entered && useNavStore.getState().mode === 'waiting' && pose.current)
      playIntro(pose.current)
  }, [entered])

  useEffect(() => {
    const unsubscribe = useNavStore.subscribe((state, previous) => {
      if (state.mode !== 'tour' || previous.mode !== 'tour' || !pose.current) return
      if (cameraKey(state) !== cameraKey(previous)) moveCamera(pose.current, previous, state)
    })
    return () => {
      unsubscribe()
      if (active) {
        active.kill()
        active = null
        setIntroSkipper(null)
        rigState.fade = 0
        rigState.doorOpen = 1
        const nav = useNavStore.getState()
        if (nav.mode === 'intro') useNavStore.setState({ mode: 'tour' })
        useNavStore.setState({ busy: false })
      }
    }
  }, [])

  useFrame((state, delta) => {
    const current = pose.current
    if (!current) return
    const camera = state.camera as PerspectiveCamera
    const nav = useNavStore.getState()

    const aspect = state.size.width / Math.max(1, state.size.height)
    const fov = fovFor(aspect)
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    if (Math.abs(aspect - viewport.aspect) > 0.005) {
      // The screen changed shape (resize, phone turned): re-frame the current view in place.
      viewport.aspect = aspect
      if (!active && nav.mode === 'tour') {
        const next = poseFor(nav)
        current.position.copy(next.position)
        current.target.copy(next.target)
      }
    }

    // Idle parallax: mouse only, never with reduced motion, smaller when focused on something.
    const allowed = nav.mode === 'tour' && !isCoarsePointer && !reducedMotionSignal.get()
    const amount = nav.focus ? PARALLAX * 0.25 : PARALLAX
    easing.damp3(
      parallax.current,
      allowed ? [state.pointer.x * amount, state.pointer.y * amount * 0.6, 0] : [0, 0, 0],
      0.4,
      delta,
    )

    camera.position.copy(current.position)
    camera.lookAt(current.target)
    camera.translateX(parallax.current.x)
    camera.translateY(parallax.current.y)
    camera.lookAt(current.target)
  })

  return null
}
