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

export function toggleTheme() {
  setTheme(themeSignal.get() === 'dark' ? 'light' : 'dark')
}
