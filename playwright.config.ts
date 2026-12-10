import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, devices } from '@playwright/test'

// Smoke test of the built showcase (dist-showcase/, produced by `pnpm build`)
// served by `vite preview`, in light and dark. Port 4183 by default (4173 is
// commonly used by other local previews): override with SMOKE_PORT.
const port = Number(process.env.SMOKE_PORT ?? 4183)
const origin = `http://127.0.0.1:${port}`

if (!existsSync(resolve(import.meta.dirname, 'dist-showcase/index.html'))) {
  throw new Error(
    'dist-showcase/ is missing: run "pnpm build" before "pnpm smoke".'
  )
}

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never' }]]
    : [['list']],
  use: { baseURL: origin },
  projects: [
    {
      name: 'light',
      use: { ...devices['Desktop Chrome'], colorScheme: 'light' },
    },
    {
      name: 'dark',
      use: { ...devices['Desktop Chrome'], colorScheme: 'dark' },
    },
  ],
  webServer: {
    // Always our own build: never reuse a server that happens to listen there.
    command: `pnpm exec vite preview --host 127.0.0.1 --port ${port} --strictPort`,
    url: origin,
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
