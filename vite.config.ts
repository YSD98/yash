import { copyFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const APP_ENTRY = '/src/main.tsx'

/**
 * Lists the 3D app's JS and CSS files (with sizes) in index.html, so the 2D loader can
 * download them with real byte progress before importing the app (src/loader/network.ts).
 * Files the loader itself already loaded are left out.
 */
function engineManifest(): Plugin {
  let base = '/'
  return {
    name: 'engine-manifest',
    apply: 'build',
    configResolved(config) {
      base = config.base
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle
        if (!bundle) return html
        const chunks = Object.values(bundle).filter((item) => item.type === 'chunk')
        const byFile = new Map(chunks.map((chunk) => [chunk.fileName, chunk]))

        // Everything reachable from the loader entry is already downloaded.
        const loaderFiles = new Set<string>()
        const markLoader = (fileName: string) => {
          if (loaderFiles.has(fileName)) return
          loaderFiles.add(fileName)
          byFile.get(fileName)?.imports.forEach(markLoader)
        }
        chunks.filter((chunk) => chunk.isEntry).forEach((chunk) => markLoader(chunk.fileName))

        const app = chunks.find((chunk) =>
          chunk.facadeModuleId?.replace(/\\/g, '/').endsWith(APP_ENTRY),
        )
        if (!app) {
          this.warn(`engine-manifest: app chunk for ${APP_ENTRY} not found`)
          return html
        }

        const files = new Map<string, number>()
        const addChunk = (fileName: string) => {
          if (files.has(fileName) || loaderFiles.has(fileName)) return
          const chunk = byFile.get(fileName)
          if (!chunk) return
          files.set(fileName, Buffer.byteLength(chunk.code))
          chunk.viteMetadata?.importedCss.forEach((css) => {
            const asset = bundle[css]
            if (asset?.type === 'asset') files.set(css, Buffer.byteLength(asset.source))
          })
          chunk.imports.forEach(addChunk)
        }
        addChunk(app.fileName)

        const manifest = [...files].map(([fileName, bytes]) => ({ url: base + fileName, bytes }))
        const json = JSON.stringify(manifest).replace(/</g, '\\u003c')
        return html.replace(
          '</head>',
          `  <script type="application/json" id="engine-manifest">${json}</script>\n  </head>`,
        )
      },
    },
  }
}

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
  plugins: [react(), engineManifest(), githubPagesExtras()],
  build: {
    target: 'es2022',
    // The 3D app (React + three.js + drei) is one large lazy chunk behind the loader.
    chunkSizeWarningLimit: 1600,
  },
})
