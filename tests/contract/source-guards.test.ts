import { describe, expect, it } from 'vitest'

// Every source file of the library, as raw text. The showcase is app-only.
const files = import.meta.glob(
  ['/src/**/*.{ts,tsx,css}', '!/src/showcase/**', '!/src/**/*.test.*'],
  { query: '?raw', import: 'default', eager: true }
)

describe('source contract', () => {
  it('scans the library sources', () => {
    expect(Object.keys(files).length).toBeGreaterThan(100)
    expect(Object.keys(files).some((f) => f.includes('/showcase/'))).toBe(false)
  })

  // The design tokens are oklch() since Tailwind 4: wrapping a token in hsl()
  // yields an invalid colour (black chart bars).
  it('uses no hsl(var(...)) outside the showcase', () => {
    const offenders = Object.entries(files)
      .filter(([, text]) => text.includes('hsl(var('))
      .map(([path]) => path)
    expect(offenders).toEqual([])
  })
})
