import { defineConfig } from '@playwright/test'

// Każdy worktree dostaje własny port (D-023: tylko 127.0.0.1), żeby równoległe e2e agentów się nie zderzały.
// E2E_PORT nadpisuje wybór.
function portForCwd(): number {
  let hash = 0
  for (const char of process.cwd().toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return 4200 + (hash % 700)
}

const port = Number(process.env.E2E_PORT ?? portForCwd())
const baseURL = `http://127.0.0.1:${port}`
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { browserName: 'chromium', baseURL },
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
  },
})
