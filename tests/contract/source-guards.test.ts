import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

// Every source file of the library, as raw text. The showcase is app-only.
// Read with node:fs rather than import.meta.glob(?raw): Vitest replaces every
// .css module by an empty string (even with ?raw), which would blind the guard
// on the design tokens (src/styles.css), its most likely place of regression.
const root = resolve(import.meta.dirname, '../..')
const src = join(root, 'src')

const files = Object.fromEntries(
  (readdirSync(src, { recursive: true }) as string[])
    .map((f) => f.split(sep).join('/'))
    .filter((f) => /\.(ts|tsx|css)$/.test(f))
    .filter((f) => !f.startsWith('showcase/') && !/\.test\./.test(f))
    .map((f) => [`/src/${f}`, readFileSync(join(src, f), 'utf8')])
)

describe('source contract', () => {
  it('scans the library sources', () => {
    expect(Object.keys(files).length).toBeGreaterThan(100)
    expect(Object.keys(files).some((f) => f.includes('/showcase/'))).toBe(false)
  })

  // A scan that reads nothing is a green guard that guards nothing.
  it('reads real content, stylesheets included', () => {
    const empty = Object.entries(files)
      .filter(([, text]) => text.trim() === '')
      .map(([path]) => path)
    expect(empty).toEqual([])
    expect(Object.keys(files)).toContain('/src/styles.css')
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
