import { copyFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * GitHub Pages extras, added to every production build (CI and `npm run deploy`):
 * - 404.html: a copy of index.html, so a mistyped URL still loads the site
 * - .nojekyll: stops GitHub Pages from running Jekyll over the built files
 */
function githubPagesExtras(): Plugin {
  let outDir = 'dist'
  return {
    name: 'github-pages-extras',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      await copyFile(resolve(outDir, 'index.html'), resolve(outDir, '404.html'))
      await writeFile(resolve(outDir, '.nojekyll'), '')
    },
  }
}

export default defineConfig({
  // Site is served from https://ysd98.github.io/yash/
  // Change to '/' if the site moves to ysd98.github.io or a custom domain.
  base: '/yash/',
  plugins: [react(), githubPagesExtras()],
  build: {
    target: 'es2022',
    // three.js alone is ~700 KB minified; real splitting comes with the loader in phase 1.
    chunkSizeWarningLimit: 1500,
  },
  server: {
    open: true,
  },
})
