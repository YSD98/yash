import type { UnsupportedReason } from './support'

export const RESUME_URL = `${import.meta.env.BASE_URL}resume.pdf`

const REASON_TEXT: Record<UnsupportedReason, string> = {
  flag: 'Showing this on purpose for testing (?nowebgl).',
  features: 'This browser is missing features the 3D office needs.',
  webgl2: "This browser or device can't run WebGL 2, which the 3D office needs.",
  crash: 'Something went wrong while starting the 3D office.',
  'context-lost': 'The graphics card stopped responding to the 3D office.',
}

let resumeCheck: Promise<boolean> | null = null

/**
 * Is the resume actually published? A missing file returns the HTML 404 page, not a PDF.
 * Checked once per visit (the popup and the contact tablet both ask).
 */
export function resumeAvailable(): Promise<boolean> {
  resumeCheck ??= fetch(RESUME_URL, { method: 'HEAD', cache: 'no-store' })
    .then((res) => res.ok && (res.headers.get('content-type') ?? '').includes('pdf'))
    .catch(() => false)
  return resumeCheck
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}

function link(label: string, href: string, opts: { download?: boolean; primary?: boolean } = {}) {
  const a = el('a', opts.primary ? 'btn btn--primary' : 'btn', label)
  a.href = href
  a.target = '_blank'
  a.rel = 'noopener'
  if (opts.download) a.setAttribute('download', 'Yash-Resume.pdf')
  return a
}

let shown = false

/**
 * Replaces the whole experience with the "not supported" popup and the resume.
 * Used by the loader's support check, the React error boundary and WebGL context loss.
 */
export function showUnsupported(reason: UnsupportedReason) {
  if (shown) return
  shown = true

  const shell = document.getElementById('shell') ?? document.body
  document.getElementById('loader')?.remove()
  const root = document.getElementById('root')
  if (root) root.hidden = true

  const overlay = el('div', 'unsupported')
  overlay.setAttribute('role', 'dialog')
  overlay.setAttribute('aria-modal', 'true')
  overlay.setAttribute('aria-labelledby', 'unsupported-title')

  const card = el('div', 'unsupported__card')
  const title = el('h1', 'unsupported__title', "This browser can't open the 3D office")
  title.id = 'unsupported-title'
  card.append(
    title,
    el('p', 'unsupported__reason', REASON_TEXT[reason]),
    el(
      'p',
      'unsupported__text',
      'Try a recent version of Chrome, Edge, Firefox or Safari. Meanwhile, here is my resume:',
    ),
  )

  const resumeSlot = el('div', 'unsupported__resume')
  resumeSlot.append(el('p', 'unsupported__muted', 'Looking for the resume…'))
  card.append(resumeSlot)

  if (reason === 'crash' || reason === 'context-lost') {
    const actions = el('div', 'unsupported__actions')
    const reload = el('button', 'btn', 'Reload the page')
    reload.type = 'button'
    reload.addEventListener('click', () => window.location.reload())
    actions.append(reload)
    card.append(actions)
  }

  overlay.append(card)
  shell.append(overlay)

  void resumeAvailable().then((available) => {
    resumeSlot.replaceChildren()
    if (!available) {
      resumeSlot.append(el('p', 'unsupported__muted', 'The resume will be available here soon.'))
      return
    }
    // Phones and tablets rarely show PDFs inline, so they get buttons only.
    const canEmbed = !window.matchMedia('(pointer: coarse)').matches
    if (canEmbed) {
      const frame = el('iframe', 'unsupported__pdf')
      frame.src = RESUME_URL
      frame.title = 'Resume (PDF)'
      resumeSlot.append(frame)
    }
    const actions = el('div', 'unsupported__actions')
    actions.append(
      link('Open resume', RESUME_URL, { primary: true }),
      link('Download PDF', RESUME_URL, { download: true }),
    )
    resumeSlot.append(actions)
  })
}
