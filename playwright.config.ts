import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  use: { baseURL: 'http://127.0.0.1:4173', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-webkit', use: { ...devices['iPhone 13'] } },
  ],
  workers: 2,
  webServer: {
    // Exercise the production routes and _headers with a local Cloudflare runtime.
    command:
      'npm run preview:cloudflare -- --port 4173 --inspector-port 0 --no-show-interactive-dev-session',
    env: { WRANGLER_SEND_METRICS: 'false' },
    url: 'http://127.0.0.1:4173',
  },
})
