import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4176'
export default defineConfig({
  testDir: './e2e',
  use: { browserName: 'chromium', baseURL },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4176 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
})
