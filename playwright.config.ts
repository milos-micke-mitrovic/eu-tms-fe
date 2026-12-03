import { defineConfig } from '@playwright/test'

// Smoke tests against the real local stack (docker backend + Vite dev server).
// Not run in CI: there is no backend there. See README "E2E smoke test".
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:7445'

export default defineConfig({
  testDir: './e2e',
  // Two workers stay well under the backend's 300 reads/min rate limit.
  workers: 2,
  fullyParallel: true,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    // Uses the installed Google Chrome; no Playwright browser download needed.
    channel: 'chrome',
    viewport: { width: 1512, height: 900 },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    { name: 'smoke', testMatch: /\.spec\.ts/, dependencies: ['setup'] },
  ],
  // Reuses `pnpm dev` if it is already running, otherwise starts it.
  webServer: {
    command: 'pnpm dev',
    url: baseURL,
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
