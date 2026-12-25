import {defineConfig} from '@playwright/test';

const ci = !!process.env.CI;

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  workers: ci ? 3 : 5,
  timeout: 90_000,
  expect: {timeout: 10_000},
  reporter: ci ? [['list'], ['github'], ['html', {open: 'never'}]] : 'list',
  use: {
    // Yerelde kurulu Chrome, CI'da Playwright'ın Chromium'u kullanılır.
    channel: ci ? undefined : 'chrome',
    viewport: {width: 1440, height: 900},
    // Animasyonsuz sahne daha az çizim yapar. Hareketi deneyen testler bunu kapatır.
    contextOptions: {reducedMotion: 'reduce'},
    launchOptions: {args: ci ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []},
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
});
