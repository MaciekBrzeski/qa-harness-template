import { defineConfig } from '@playwright/test';
import harnessConfig from '../../qa-harness.config';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 1,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.APP_URL ?? harnessConfig.aut.baseURL,
    extraHTTPHeaders: {
      Accept: 'application/json',
    },
  },
});
