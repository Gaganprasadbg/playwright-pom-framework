import { defineConfig, devices } from '@playwright/test';
import { env, STORAGE_STATE } from './src/config/env';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,          // tests inside one file also run in parallel
  forbidOnly: env.isCI,         // a leftover test.only fails the build
  retries: env.isCI ? 2 : 0,    // retry only on CI, so flakiness is visible locally
  workers: env.isCI ? 2 : undefined,
  timeout: 30_000,              // whole test
  expect: { timeout: 7_000 },   // each auto-retrying assertion

  // blob reports from each CI shard are merged into one HTML report later
  reporter: env.isCI ? [['blob'], ['github']] : [['list'], ['html', { open: 'never' }]],

  use: {
    testIdAttribute: 'data-test', // getByTestId() now reads SauceDemo's data-test
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    // Runs first; logs in once and saves the session to disk
    { name: 'setup', testMatch: /.*\.setup\.ts/, use: { baseURL: env.uiBaseUrl } },

    // UI projects depend on setup and start already logged in
    ...[
      { name: 'chromium', device: devices['Desktop Chrome'] },
      { name: 'firefox', device: devices['Desktop Firefox'] },
      { name: 'webkit', device: devices['Desktop Safari'] },
      { name: 'mobile-chrome', device: devices['Pixel 7'] },
    ].map(({ name, device }) => ({
      name,
      testDir: './tests/ui',
      dependencies: ['setup'],
      use: { ...device, baseURL: env.uiBaseUrl, storageState: STORAGE_STATE },
    })),

    // No browser needed
    { name: 'api', testDir: './tests/api', use: { baseURL: env.apiBaseUrl } },
  ],
});
