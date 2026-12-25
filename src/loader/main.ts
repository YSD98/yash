/**
 * Entry point of the whole site. It runs before React and three.js are downloaded
 * (plan §4.9):
 *   1. checks browser support (unsupported browsers get the resume popup and nothing heavy),
 *   2. shows the interactive 2D loader (particle name, build log, mini terminal),
 *   3. downloads the 3D app with real progress, handling slow and failing connections,
 *   4. waits for the app's first frame, then offers "Enter the office".
 */
import './loader.css'
import { profile } from '../content/profile'
import { deviceSignal, initDevice, toLocalPoint } from '../shell/device'
import { enterFullscreen, fullscreenSupported, isIOSPhone, isStandalone } from '../shell/fullscreen'
import { reducedMotionSignal } from '../shell/motion'
import { initialQualityReason, qualitySignal, setQuality } from '../shell/quality'
import { checkSupport } from '../shell/support'
import { followSystemTheme, themeSignal, toggleTheme } from '../shell/theme'
import { showUnsupported } from '../shell/unsupported'
import { loaderBus } from './bus'
import { createLog, type LogLine } from './log'
import { EngineDownloader, readEngineManifest, type EngineFile } from './network'
import { ParticleName } from './particles'
import { createTerminal } from './terminal'

declare global {
  interface Window {
    __officeLoaderStarted?: boolean
  }
}
// Tells index.html's legacy fallback that a modern browser is running the loader.
window.__officeLoaderStarted = true

const MIN_VISIBLE_MS = 800
const LEAVE_MS = 700
/** Share of the progress bar for each stage. */
const WEIGHTS = { engine: 0.6, assets: 0.3, scene: 0.1 }

interface NoticeAction {
  label: string
  onClick(): void
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const isAbortError = (error: unknown) =>
  error instanceof DOMException && error.name === 'AbortError'

function query<T extends HTMLElement>(selector: string): T {
  const node = document.querySelector<T>(selector)
  if (!node) throw new Error(`Loader markup is missing ${selector}`)
  return node
}

function waitForTrue(signal: { get(): boolean; subscribe(fn: (v: boolean) => void): () => void }) {
  return new Promise<void>((resolve) => {
    if (signal.get()) return resolve()
    const stop = signal.subscribe((value) => {
      if (!value) return
      stop()
      resolve()
    })
  })
}

async function boot() {
  initDevice()
  document.documentElement.setAttribute('data-shell-ready', '')

  const support = checkSupport()
  if (!support.ok) {
    showUnsupported(support.reason)
    return
  }

  const startedAt = performance.now()
  const device = deviceSignal.get()
  const reduceMotion = reducedMotionSignal.get()

  const loaderEl = query<HTMLDivElement>('#loader')
  const bar = query<HTMLDivElement>('.loader__bar')
  const progressEl = query<HTMLDivElement>('.loader__progress')
  const statusText = query<HTMLSpanElement>('.loader__status-text')
  const percentText = query<HTMLSpanElement>('.loader__percent')
  const noticeEl = query<HTMLDivElement>('.loader__notice')
  const enterButton = query<HTMLButtonElement>('.loader__enter')
  const hintEl = query<HTMLParagraphElement>('.loader__hint')
  query<HTMLParagraphElement>('.loader__title').textContent = profile.shortTitle

  // ---- Particle name ------------------------------------------------------------
  const particles = new ParticleName(
    query<HTMLCanvasElement>('.loader__particles'),
    profile.name.toUpperCase(),
    { maxParticles: device.isHandheld ? 700 : 1400, reduceMotion },
  )
  themeSignal.subscribe(() => particles.refreshColors())
  followSystemTheme()

  let releaseTimer = 0
  const trackPointer = (event: PointerEvent) => {
    window.clearTimeout(releaseTimer)
    particles.setPointer(toLocalPoint(event.clientX, event.clientY))
  }
  loaderEl.addEventListener('pointermove', trackPointer)
  loaderEl.addEventListener('pointerdown', trackPointer)
  loaderEl.addEventListener('pointerleave', () => particles.setPointer(null))
  loaderEl.addEventListener('pointercancel', () => particles.setPointer(null))
  loaderEl.addEventListener('pointerup', (event) => {
    if (event.pointerType === 'mouse') return
    releaseTimer = window.setTimeout(() => particles.setPointer(null), 250) // finger lifted
  })

  // ---- Build log and terminal -----------------------------------------------------
  const log = createLog(query<HTMLDivElement>('.loader__log'))
  createTerminal(query<HTMLDivElement>('.loader__terminal'), {
    showInput: !device.isCoarsePointer,
    onToggleTheme: () => {
      toggleTheme()
      return `Lights switched to ${themeSignal.get()} mode.`
    },
  })

  // ---- Progress -------------------------------------------------------------------
  const progress = { engine: 0, assets: 0, scene: 0 }
  const render = () => {
    const total =
      progress.engine * WEIGHTS.engine +
      progress.assets * WEIGHTS.assets +
      progress.scene * WEIGHTS.scene
    const percent = Math.round(total * 100)
    bar.style.transform = `scaleX(${total})`
    percentText.textContent = `${percent}%`
    progressEl.setAttribute('aria-valuenow', String(percent))
    particles.setProgress(total)
  }
  const setStatus = (text: string) => {
    statusText.textContent = text
  }

  // ---- Notices (one slot; each notice has an owner so it is only cleared by its owner) --
  let noticeOwner = ''
  const showNotice = (
    owner: string,
    kind: 'info' | 'warn' | 'error',
    text: string,
    actions: NoticeAction[] = [],
  ) => {
    noticeOwner = owner
    noticeEl.className = `loader__notice loader__notice--${kind}`
    const message = document.createElement('p')
    message.textContent = text
    const buttons = document.createElement('div')
    buttons.className = 'loader__notice-actions'
    for (const action of actions) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'btn btn--small'
      button.textContent = action.label
      button.addEventListener('click', action.onClick)
      buttons.append(button)
    }
    noticeEl.replaceChildren(message, ...(actions.length ? [buttons] : []))
    noticeEl.hidden = false
  }
  const hideNotice = (owner?: string) => {
    if (owner && owner !== noticeOwner) return
    noticeEl.hidden = true
    noticeOwner = ''
  }

  // ---- Quality: explain an automatic switch to lite --------------------------------
  if (initialQualityReason === 'slow-connection') {
    log.line('slow connection detected').ok('lite mode')
    showNotice('quality', 'info', 'Slow connection, so the lite version is loading.', [
      {
        label: 'Load full quality',
        onClick: () => {
          setQuality('full')
          hideNotice('quality')
        },
      },
    ])
  }

  log.line('unlocking the office').ok()

  // ---- Stage 1: download the engine (React, three.js, the app) ----------------------
  setStatus('Fetching the engine…')
  const engineLine = log.line('fetching engine (react, three.js)')
  const files = readEngineManifest()
  if (files.length > 0) {
    await downloadEngine(files, engineLine)
  }
  progress.engine = 1
  engineLine.ok()
  render()

  // ---- Stage 2: start the app and load its assets ------------------------------------
  setStatus('Arranging the furniture…')
  const assetsLine = log.line('arranging the furniture')
  try {
    await import('../main')
  } catch (error) {
    console.error(error)
    assetsLine.fail()
    setStatus("The office couldn't open.")
    showNotice('app', 'error', 'Something went wrong while starting. Please try again.', [
      { label: 'Reload', onClick: () => window.location.reload() },
    ])
    return
  }
  loaderBus.assets.subscribe(({ loaded, total }) => {
    if (total > 0) {
      progress.assets = loaded / total
      assetsLine.status(`${loaded}/${total}`)
      render()
    }
  })

  // ---- Stage 3: first frame and shader compile ----------------------------------------
  const shaderLine = log.line('brewing coffee (compiling shaders)')
  await waitForTrue(loaderBus.ready)
  progress.assets = 1
  progress.scene = 1
  assetsLine.ok()
  shaderLine.ok()
  render()

  const remaining = MIN_VISIBLE_MS - (performance.now() - startedAt)
  if (remaining > 0) await sleep(remaining)

  hideNotice('engine')
  setStatus('The office is open.')
  log.line('office is open').ok('✓')
  particles.celebrate()
  showEnter()

  // ---- helpers that need the elements above -------------------------------------------

  function downloadEngine(engineFiles: EngineFile[], line: LogLine): Promise<void> {
    return new Promise((resolve) => {
      const downloader = new EngineDownloader(engineFiles, {
        onProgress(loaded, total) {
          progress.engine = total ? loaded / total : 0
          line.status(`${Math.round(progress.engine * 100)}%`)
          render()
        },
        onSlow(etaSeconds) {
          if (qualitySignal.get() === 'lite') {
            showNotice(
              'engine',
              'info',
              `This is taking a while (about ${etaSeconds} s left). Hang tight.`,
            )
            return
          }
          showNotice('engine', 'warn', `This is taking a while (about ${etaSeconds} s left).`, [
            {
              label: 'Switch to lite mode',
              onClick: () => {
                setQuality('lite')
                showNotice('engine', 'info', 'Lite mode on: lighter graphics, same office.')
              },
            },
          ])
        },
        onStall() {
          showNotice('engine', 'warn', 'Still working. Your connection seems slow.', [
            {
              label: 'Retry',
              onClick: () => {
                hideNotice('engine')
                line.status('retrying…')
                attempt()
              },
            },
          ])
        },
        onRetry(count) {
          line.status(`retrying (${count}/2)…`)
        },
      })

      const attempt = () => {
        downloader.run().then(
          () => {
            hideNotice('engine')
            resolve()
          },
          (error: unknown) => {
            if (isAbortError(error)) return // replaced by a newer attempt
            console.error(error)
            line.fail()
            setStatus("Something didn't load.")
            showNotice(
              'engine',
              'error',
              "Something didn't load. Check your connection and try again.",
              [
                {
                  label: 'Retry',
                  onClick: () => {
                    hideNotice('engine')
                    setStatus('Fetching the engine…')
                    line.status('retrying…')
                    attempt()
                  },
                },
                {
                  label: 'Try lite mode',
                  onClick: () => {
                    setQuality('lite')
                    hideNotice('engine')
                    setStatus('Fetching the engine…')
                    line.status('retrying…')
                    attempt()
                  },
                },
              ],
            )
          },
        )
      }
      attempt()
    })
  }

  function showEnter() {
    const offerFullscreen = device.isHandheld && fullscreenSupported() && !isStandalone
    enterButton.textContent = offerFullscreen
      ? 'Enter the office · full screen'
      : 'Enter the office'
    enterButton.hidden = false
    progressEl.classList.add('is-complete')
    if (device.isHandheld && isIOSPhone && !isStandalone) {
      hintEl.textContent = 'Tip: tap Share, then "Add to Home Screen" to open it in full screen.'
      hintEl.hidden = false
    }
    if (!device.isCoarsePointer) enterButton.focus({ preventScroll: true })

    let entered = false
    const enter = () => {
      if (entered) return
      entered = true
      // Called straight from the tap/keypress, which browsers require for full screen.
      if (deviceSignal.get().isHandheld && fullscreenSupported()) void enterFullscreen()
      loaderBus.entered.set(true)
      loaderEl.classList.add('is-leaving')
      // The Enter button is about to go: hand focus to the app, so the next Tab lands in the
      // app's text version instead of falling off the end of the page with the loader.
      const appRoot = document.getElementById('root')
      if (appRoot) {
        appRoot.tabIndex = -1
        appRoot.focus({ preventScroll: true })
      }
      document.removeEventListener('keydown', onKey)
      window.setTimeout(() => {
        particles.destroy()
        loaderEl.remove()
      }, LEAVE_MS)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter') return
      const target = event.target as HTMLElement | null
      if (target?.tagName === 'INPUT' || target === enterButton) return
      enter()
    }
    enterButton.addEventListener('click', enter)
    document.addEventListener('keydown', onKey)
  }
}

boot().catch((error: unknown) => {
  console.error(error)
  showUnsupported('crash')
})
