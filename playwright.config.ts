import { defineConfig, devices } from '@playwright/test';

// E2E runs the production build behind `vite preview`, proxying /api to a real backend
// (FANFARR_API_UPSTREAM, default http://localhost:8686). In CI that backend is the pinned
// backend image started with fake providers (ADR 0013).
export default defineConfig({
  testDir: './e2e',
  // One shared backend (and one admin account): run files one after another.
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:8687',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm build && pnpm preview',
    url: 'http://localhost:8687',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
