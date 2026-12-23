import { defineConfig } from 'cf/config'

// Pantune has no server code: Cloudflare only serves the files in `dist/`,
// which `npm run deploy` builds and passes to `cf`.
export default defineConfig({
  worker: {
    name: 'pantune',
    compatibilityDate: '2026-12-22',
    // The only address: measurements are stored per address, so there is no workers.dev one.
    domains: ['handpan-stimmen.com'],
    workersDev: false,
  },
})
