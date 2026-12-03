/**
 * The 3D app. Not loaded directly by index.html: the 2D loader (src/loader/main.ts)
 * downloads it with progress and then imports this file.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { bindShellToStore } from './state/store'

bindShellToStore()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
