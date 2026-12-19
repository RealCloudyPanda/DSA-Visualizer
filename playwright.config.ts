import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.E2E_PORT ?? 3200)
const remote = process.env.E2E_BASE_URL

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: remote ?? `http://localhost:${port}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
  webServer: remote ? undefined : { command: `npx next start -p ${port}`, url: `http://localhost:${port}`, reuseExistingServer: !process.env.CI, env: { NIGHTSHIFT_SESSION_SECRET: process.env.NIGHTSHIFT_SESSION_SECRET ?? 'local-e2e-secret-that-is-at-least-32-chars' }, timeout: 120_000 },
})
