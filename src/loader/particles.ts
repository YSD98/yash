/**
 * The interactive particle name on the loading screen (plan §4.9).
 * Particles fill in the name as loading progresses, so the name works as a progress bar,
 * and they scatter away from the cursor or finger and spring back.
 */
interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  tx: number
  ty: number
  seed: number
}

const SPRING = 0.075
const DAMPING = 0.82
const DUST_ALPHA = 0.22

interface ParticleOptions {
  maxParticles: number
  reduceMotion: boolean
}

export class ParticleName {
  private readonly canvas: HTMLCanvasElement
  private readonly text: string
  private readonly options: ParticleOptions
  private readonly ctx: CanvasRenderingContext2D
  private particles: Particle[] = []
  private width = 0
  private height = 0
  private dpr = 1
  private size = 3
  private progress = 0
  private shown = 0
  private pointer: { x: number; y: number } | null = null
  private pointerRadius = 90
  private frame = 0
  private running = false
  private colors = { accent: '#ff9a8b', dust: '#8a90a0' }
  private readonly resizeObserver: ResizeObserver

  constructor(canvas: HTMLCanvasElement, text: string, options: ParticleOptions) {
    this.canvas = canvas
    this.text = text
    this.options = options
    this.ctx = canvas.getContext('2d')!
    this.refreshColors()
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(canvas)
    this.resize()
    document.addEventListener('visibilitychange', this.onVisibility)
    if (!options.reduceMotion) this.start()
  }

  /** 0..1, how much of the name is filled in. */
  setProgress(value: number) {
    this.progress = Math.min(1, Math.max(0, value))
    if (this.options.reduceMotion) this.drawStatic()
  }

  /** Pointer position in the canvas's own CSS pixels, or null when the pointer leaves. */
  setPointer(point: { x: number; y: number } | null) {
    this.pointer = point
  }

  /** A small outward burst when loading completes. */
  celebrate() {
    if (this.options.reduceMotion) return
    for (const p of this.particles) {
      const angle = p.seed * Math.PI * 2
      p.vx += Math.cos(angle) * 6
      p.vy += Math.sin(angle) * 6
    }
  }

  /** Re-reads the theme colours from the CSS variables. */
  refreshColors() {
    const style = getComputedStyle(document.documentElement)
    this.colors = {
      accent: style.getPropertyValue('--accent').trim() || this.colors.accent,
      dust: style.getPropertyValue('--muted').trim() || this.colors.dust,
    }
    if (this.options.reduceMotion) this.drawStatic()
  }

  destroy() {
    this.running = false
    cancelAnimationFrame(this.frame)
    this.resizeObserver.disconnect()
    document.removeEventListener('visibilitychange', this.onVisibility)
  }

  private onVisibility = () => {
    if (document.hidden) {
      this.running = false
      cancelAnimationFrame(this.frame)
    } else if (!this.options.reduceMotion) {
      this.start()
    }
  }

  private start() {
    if (this.running) return
    this.running = true
    const loop = () => {
      if (!this.running) return
      this.step()
      this.frame = requestAnimationFrame(loop)
    }
    this.frame = requestAnimationFrame(loop)
  }

  private resize() {
    // clientWidth/Height are layout sizes, so they stay correct inside the rotated shell.
    const width = this.canvas.clientWidth
    const height = this.canvas.clientHeight
    if (!width || !height) return
    this.width = width
    this.height = height
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.canvas.width = Math.round(width * this.dpr)
    this.canvas.height = Math.round(height * this.dpr)
    this.buildTargets()
    if (this.options.reduceMotion) this.drawStatic()
  }

  /** Draws the name off-screen and samples its pixels as particle targets. */
  private buildTargets() {
    const { width, height } = this
    const fontSize = Math.min(width * 0.21, height * 0.3)
    const gap = Math.max(3, Math.round(fontSize / 36))
    this.size = Math.max(2, gap * 0.62)
    this.pointerRadius = Math.max(50, fontSize * 0.45)

    const off = document.createElement('canvas')
    off.width = Math.ceil(width)
    off.height = Math.ceil(height)
    const octx = off.getContext('2d', { willReadFrequently: true })!
    octx.fillStyle = '#000'
    octx.textAlign = 'center'
    octx.textBaseline = 'middle'
    octx.font = `800 ${fontSize}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`
    octx.fillText(this.text, width / 2, height * 0.34)
    const data = octx.getImageData(0, 0, off.width, off.height).data

    let targets: { x: number; y: number }[] = []
    for (let y = 0; y < off.height; y += gap) {
      for (let x = 0; x < off.width; x += gap) {
        if (data[(y * off.width + x) * 4 + 3] > 128) targets.push({ x, y })
      }
    }
    if (targets.length > this.options.maxParticles) {
      targets = shuffle(targets).slice(0, this.options.maxParticles)
    }
    // Reveal roughly left to right, so the name "writes" itself as it loads.
    targets.sort((a, b) => a.x + jitter(a) - (b.x + jitter(b)))

    const previous = this.particles
    this.particles = targets.map((t, i) => {
      const old = previous[i]
      return {
        x: old?.x ?? Math.random() * width,
        y: old?.y ?? Math.random() * height,
        vx: 0,
        vy: 0,
        tx: t.x,
        ty: t.y,
        seed: old?.seed ?? Math.random(),
      }
    })
  }

  private step() {
    const { ctx, particles, width, height, pointer, pointerRadius } = this
    // Ease the filled count towards the real progress, so jumps look smooth.
    const target = this.progress * particles.length
    this.shown += (target - this.shown) * 0.08
    const shown = Math.round(this.shown)
    const time = performance.now() / 1000
    const r2 = pointerRadius * pointerRadius

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)

    // Dust: particles not yet part of the name drift slowly.
    ctx.globalAlpha = DUST_ALPHA
    ctx.fillStyle = this.colors.dust
    for (let i = shown; i < particles.length; i++) {
      const p = particles[i]
      p.vx = (p.vx + Math.sin(time * 0.6 + p.seed * 40) * 0.03) * 0.97
      p.vy = (p.vy + Math.cos(time * 0.5 + p.seed * 60) * 0.03) * 0.97
      this.applyPointer(p, pointer, r2, pointerRadius)
      p.x = wrap(p.x + p.vx, width)
      p.y = wrap(p.y + p.vy, height)
      ctx.fillRect(p.x, p.y, this.size * 0.8, this.size * 0.8)
    }

    // The name: particles spring to their targets.
    ctx.globalAlpha = 1
    ctx.fillStyle = this.colors.accent
    for (let i = 0; i < shown; i++) {
      const p = particles[i]
      p.vx = (p.vx + (p.tx - p.x) * SPRING) * DAMPING
      p.vy = (p.vy + (p.ty - p.y) * SPRING) * DAMPING
      this.applyPointer(p, pointer, r2, pointerRadius)
      p.x += p.vx
      p.y += p.vy
      ctx.fillRect(p.x, p.y, this.size, this.size)
    }
  }

  private applyPointer(
    p: Particle,
    pointer: { x: number; y: number } | null,
    r2: number,
    radius: number,
  ) {
    if (!pointer) return
    const dx = p.x - pointer.x
    const dy = p.y - pointer.y
    const d2 = dx * dx + dy * dy
    if (d2 >= r2 || d2 === 0) return
    const d = Math.sqrt(d2)
    const force = (1 - d / radius) * 2.4
    p.vx += (dx / d) * force
    p.vy += (dy / d) * force
  }

  /** Reduced-motion version: no animation, the filled name is drawn in place. */
  private drawStatic() {
    const { ctx, particles } = this
    const shown = Math.round(this.progress * particles.length)
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.clearRect(0, 0, this.width, this.height)
    ctx.fillStyle = this.colors.accent
    for (let i = 0; i < shown; i++) {
      ctx.fillRect(particles[i].tx, particles[i].ty, this.size, this.size)
    }
  }
}

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

const jitterCache = new WeakMap<object, number>()
function jitter(point: object): number {
  let value = jitterCache.get(point)
  if (value === undefined) {
    value = Math.random() * 60
    jitterCache.set(point, value)
  }
  return value
}

function wrap(value: number, max: number): number {
  if (value < 0) return value + max
  if (value > max) return value - max
  return value
}
