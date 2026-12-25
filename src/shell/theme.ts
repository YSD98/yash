import { createSignal } from './signal'

export type Theme = 'light' | 'dark'

/** localStorage key. The inline script in index.html reads the same key before first paint. */
export const THEME_STORAGE_KEY = 'office-theme'

const THEME_COLORS: Record<Theme, string> = { dark: '#0f1115', light: '#f4f1ea' }

function readInitialTheme(): Theme {
  // index.html's inline script has already picked the theme and written it to <html data-theme>.
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export const themeSignal = createSignal<Theme>(readInitialTheme())

export function setTheme(theme: Theme, persist = true) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // storage blocked (private mode); the theme still applies for this visit
    }
  }
  themeSignal.set(theme)
}

/** The visitor's saved choice, if any. */
function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

/**
 * Until the visitor picks a theme, follow the system's light/dark setting live (the start
 * value already comes from it, in index.html). A choice made here is not saved.
 */
export function followSystemTheme() {
  const query = matchMedia('(prefers-color-scheme: light)')
  query.addEventListener('change', (event) => {
    if (storedTheme() === null) setTheme(event.matches ? 'light' : 'dark', false)
  })
}

export function toggleTheme() {
  setTheme(themeSignal.get() === 'dark' ? 'light' : 'dark')
}
