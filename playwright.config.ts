import { defineConfig } from '@playwright/test'

// The site is tested in a folder, as on GitHub Pages, to catch links that ignore it.
const url = 'http://localhost:4329/snowdrops/'

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Without reduced motion, contrast is sometimes measured while a button is still fading.
  use: { baseURL: url, trace: 'retain-on-failure', contextOptions: { reducedMotion: 'reduce' } },
  webServer: { command: 'pnpm preview --port 4329', url, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: 'small phone', use: { viewport: { width: 320, height: 568 }, hasTouch: true } },
    { name: 'desktop, dark', use: { viewport: { width: 1200, height: 800 }, colorScheme: 'dark' } },
  ],
})
