import { defineConfig, devices } from '@playwright/test';

// Runs against the production build so the service worker and manifest are
// exercised exactly as they will be on the phone.
export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173/her-first-gym-plan/',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'iphone-webkit',
      use: { ...devices['iPhone 13'] },
    },
  ],
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort --host 127.0.0.1',
    url: 'http://127.0.0.1:4173/her-first-gym-plan/',
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
