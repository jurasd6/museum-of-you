import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

/**
 * GitHub Pages project site for private origin `jurasd6/museum-of-you`
 * (D-029). Override with `VITE_BASE` (e.g. `./` or `/` for other hosts).
 * Dev (`vite`) stays at `/` so Playwright e2e keep working.
 */
const PAGES_BASE = '/museum-of-you/'

export default defineConfig(({ command, isPreview }) => {
  const base =
    process.env.VITE_BASE ??
    (command === 'build' || isPreview ? PAGES_BASE : '/')

  return {
    base,
    plugins: [react(), tailwind()],
    build: {
      assetsDir: 'assets',
      emptyOutDir: true,
      // Warn only — existing MVP bundle is large; code-split is a known debt.
      chunkSizeWarningLimit: 900,
    },
  }
})
