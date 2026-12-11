import { vi } from 'vitest'

/**
 * Installs a controllable window.matchMedia. `setDark` flips the
 * prefers-color-scheme query and notifies the registered listeners, like a
 * change of the OS setting would.
 */
export function mockMatchMedia(initialDark = false) {
  let dark = initialDark
  const listeners = new Set<() => void>()

  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return query.includes('prefers-color-scheme: dark') ? dark : false
    },
    media: query,
    addEventListener: (_: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
  }))

  return {
    setDark(next: boolean) {
      dark = next
      listeners.forEach((cb) => cb())
    },
    listenerCount: () => listeners.size,
  }
}
