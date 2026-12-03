import { flags } from '../shell/flags'

/** One JS or CSS file of the 3D app, listed at build time (see vite.config.ts). */
export interface EngineFile {
  url: string
  bytes: number
}

/** Reads the engine manifest that the build injects into index.html. Empty in dev. */
export function readEngineManifest(): EngineFile[] {
  const node = document.getElementById('engine-manifest')
  if (!node?.textContent) return []
  try {
    const files = JSON.parse(node.textContent) as EngineFile[]
    return Array.isArray(files) ? files : []
  } catch {
    return []
  }
}

export interface DownloadEvents {
  onProgress(loaded: number, total: number): void
  /** The expected time left is long (seconds). Fired once per download. */
  onSlow(etaSeconds: number): void
  /** No bytes arrived for STALL_MS. Fired once per stall. */
  onStall(): void
  /** A file failed and is being retried. */
  onRetry(attempt: number): void
}

const STALL_MS = 10_000
const SLOW_ETA_S = 15
const MAX_RETRIES = 2
const SLOW_FLAG_BYTES_PER_MS = 15 // ?slow simulates roughly 15 KB/s (a weak mobile signal)
const SLOW_SLICE_BYTES = 8 * 1024

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Downloads the 3D app's files with real byte progress, so the loader can show an honest
 * percentage. The later `import()` of the app is then served from the browser cache.
 */
export class EngineDownloader {
  private readonly files: EngineFile[]
  private readonly events: DownloadEvents
  private readonly loaded = new Map<string, number>()
  private readonly done = new Set<string>()
  private readonly total: number
  private controller: AbortController | null = null
  private watchdog = 0
  private startedAt = 0
  private lastBytesAt = 0
  private slowReported = false
  private stallReported = false

  constructor(files: EngineFile[], events: DownloadEvents) {
    this.files = files
    this.events = events
    this.total = files.reduce((sum, file) => sum + file.bytes, 0)
  }

  /** Downloads every file that isn't finished yet. Rejects after retries run out. */
  async run(): Promise<void> {
    this.controller?.abort()
    const controller = new AbortController()
    this.controller = controller
    this.startedAt = performance.now()
    this.lastBytesAt = this.startedAt
    this.stallReported = false
    this.startWatchdog()
    try {
      const pending = this.files.filter((file) => !this.done.has(file.url))
      await Promise.all(pending.map((file) => this.fetchWithRetry(file, controller.signal)))
    } finally {
      if (this.controller === controller) window.clearInterval(this.watchdog)
    }
  }

  /** Abandons the current attempt and starts again; finished files are kept. */
  restart(): Promise<void> {
    return this.run()
  }

  private loadedBytes() {
    let sum = 0
    for (const file of this.files) sum += Math.min(this.loaded.get(file.url) ?? 0, file.bytes)
    return sum
  }

  private report() {
    this.events.onProgress(this.loadedBytes(), this.total)
  }

  private startWatchdog() {
    window.clearInterval(this.watchdog)
    this.watchdog = window.setInterval(() => {
      const now = performance.now()
      if (!this.stallReported && now - this.lastBytesAt > STALL_MS) {
        this.stallReported = true
        this.events.onStall()
      }
      const elapsed = (now - this.startedAt) / 1000
      const loaded = this.loadedBytes()
      if (!this.slowReported && elapsed > 2 && loaded > 0) {
        const eta = (this.total - loaded) / (loaded / elapsed)
        if (eta > SLOW_ETA_S) {
          this.slowReported = true
          this.events.onSlow(Math.round(eta))
        }
      }
    }, 1000)
  }

  private async fetchWithRetry(file: EngineFile, signal: AbortSignal) {
    for (let attempt = 0; ; attempt++) {
      try {
        await this.fetchFile(file, signal)
        this.done.add(file.url)
        return
      } catch (error) {
        if (signal.aborted) throw error
        this.loaded.set(file.url, 0)
        this.report()
        if (attempt >= MAX_RETRIES) throw error
        this.events.onRetry(attempt + 1)
        await sleep(1000 * 3 ** attempt) // 1 s, then 3 s
      }
    }
  }

  private async fetchFile(file: EngineFile, signal: AbortSignal) {
    const response = await fetch(file.url, { signal })
    if (!response.ok) throw new Error(`${file.url}: HTTP ${response.status}`)
    this.loaded.set(file.url, 0)
    if (!response.body) {
      await response.arrayBuffer()
      this.loaded.set(file.url, file.bytes)
      this.lastBytesAt = performance.now()
      this.report()
      return
    }
    const reader = response.body.getReader()
    const received = (bytes: number) => {
      this.loaded.set(file.url, (this.loaded.get(file.url) ?? 0) + bytes)
      this.lastBytesAt = performance.now()
      this.stallReported = false
      this.report()
    }
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (!flags.slow) {
        received(value.byteLength)
        continue
      }
      // ?slow: release the chunk in small slices, like a weak connection would.
      for (let offset = 0; offset < value.byteLength; offset += SLOW_SLICE_BYTES) {
        if (signal.aborted) throw new DOMException('Aborted', 'AbortError')
        const slice = Math.min(SLOW_SLICE_BYTES, value.byteLength - offset)
        await sleep(slice / SLOW_FLAG_BYTES_PER_MS)
        received(slice)
      }
    }
    this.loaded.set(file.url, file.bytes)
    this.report()
  }
}
