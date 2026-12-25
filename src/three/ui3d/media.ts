import { useEffect, useMemo, useState } from 'react'
import { CanvasTexture, SRGBColorSpace, TextureLoader, VideoTexture, type Texture } from 'three'
import { useAppStore } from '../../state/store'

export interface MediaSource {
  /** A muted looping video (path from the site root). */
  video?: string
  /** A still image (path from the site root). */
  poster?: string
  /** Shown on the placeholder until real media exists. */
  label: string
  /** A second, smaller line on the placeholder. */
  caption?: string
  /** The placeholder's colour. */
  color: string
  /** Only an active screen loads and plays its video (plan §4.10). */
  active?: boolean
}

const asset = (path: string) =>
  /^(https?:)?\/\//.test(path) ? path : `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

/** A 16:9 placeholder card: a colour gradient with a label, drawn on a 2D canvas. */
function drawPlaceholder(label: string, caption: string | undefined, color: string): Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 576
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 1024, 576)
    gradient.addColorStop(0, color)
    gradient.addColorStop(1, '#111827')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 1024, 576)
    // A subtle grid, so the screen reads as a screen.
    ctx.strokeStyle = 'rgba(255,255,255,0.07)'
    ctx.lineWidth = 2
    for (let x = 64; x < 1024; x += 64) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, 576)
      ctx.stroke()
    }
    for (let y = 64; y < 576; y += 64) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(1024, y)
      ctx.stroke()
    }
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '600 64px system-ui, "Segoe UI", Roboto, sans-serif'
    ctx.fillText(label, 512, caption ? 260 : 288, 920)
    if (caption) {
      ctx.globalAlpha = 0.75
      ctx.font = '400 34px system-ui, "Segoe UI", Roboto, sans-serif'
      ctx.fillText(caption, 512, 340, 920)
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/**
 * The texture for a screen: a playing video when it has one and is active (not in lite
 * mode), else its poster image, else a labelled placeholder. Videos are muted, inline
 * and looping (needed for autoplay on iOS), loaded only while active, and fully unloaded
 * when the screen goes inactive.
 */
export function useMediaTexture({
  video,
  poster,
  label,
  caption,
  color,
  active = true,
}: MediaSource): Texture {
  const lite = useAppStore((state) => state.quality === 'lite')
  const placeholder = useMemo(() => drawPlaceholder(label, caption, color), [label, caption, color])
  useEffect(() => () => placeholder.dispose(), [placeholder])

  const [posterTexture, setPosterTexture] = useState<{ src: string; texture: Texture } | null>(null)
  useEffect(() => {
    if (!poster) return
    let cancelled = false
    let loaded: Texture | null = null
    new TextureLoader().load(asset(poster), (texture) => {
      texture.colorSpace = SRGBColorSpace
      loaded = texture
      if (cancelled) texture.dispose()
      else setPosterTexture({ src: poster, texture })
    })
    return () => {
      cancelled = true
      loaded?.dispose()
    }
  }, [poster])

  const [videoTexture, setVideoTexture] = useState<{ src: string; texture: Texture } | null>(null)
  const playVideo = Boolean(video && active && !lite)
  useEffect(() => {
    if (!playVideo || !video) return
    const element = document.createElement('video')
    element.muted = true
    element.loop = true
    element.playsInline = true
    element.crossOrigin = 'anonymous'
    element.preload = 'auto'
    element.src = asset(video)
    const texture = new VideoTexture(element)
    texture.colorSpace = SRGBColorSpace
    let cancelled = false
    // Swap to the video only once it actually plays (the poster stays up until then).
    element.addEventListener('playing', () => {
      if (!cancelled) setVideoTexture({ src: video, texture })
    })
    element.play().catch(() => undefined) // autoplay refused: keep the poster
    return () => {
      cancelled = true
      element.pause()
      element.removeAttribute('src')
      element.load()
      texture.dispose()
      setVideoTexture(null)
    }
  }, [playVideo, video])

  if (playVideo && videoTexture && videoTexture.src === video) return videoTexture.texture
  if (poster && posterTexture?.src === poster) return posterTexture.texture
  return placeholder
}
