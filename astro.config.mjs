import react from '@astrojs/react'
import { defineConfig } from 'astro/config'

// BASE_PATH is set when the site lives in a folder, as on GitHub Pages (/snowdrops/).
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'always',
  integrations: [react()],
  devToolbar: { enabled: false },
})
