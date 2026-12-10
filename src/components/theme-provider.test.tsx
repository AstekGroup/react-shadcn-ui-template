import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { mockMatchMedia } from '../../tests/match-media'
import { ThemeProvider, useTheme } from './theme-provider'

function Probe() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  return (
    <div>
      <p data-testid="state">{`${theme}/${resolvedTheme}`}</p>
      <button onClick={() => setTheme('dark')}>go dark</button>
      <button onClick={() => setTheme('light')}>go light</button>
      <button onClick={() => setTheme('system')}>go system</button>
    </div>
  )
}

const state = () => screen.getByTestId('state').textContent
const html = document.documentElement

describe('ThemeProvider', () => {
  it('falls back to the default theme when the stored value is invalid', () => {
    mockMatchMedia(false)
    localStorage.setItem('k', 'purple')
    render(
      <ThemeProvider storageKey="k" defaultTheme="dark">
        <Probe />
      </ThemeProvider>
    )
    expect(state()).toBe('dark/dark')
  })

  it('reads a valid stored value', () => {
    mockMatchMedia(false)
    localStorage.setItem('k', 'dark')
    render(
      <ThemeProvider storageKey="k">
        <Probe />
      </ThemeProvider>
    )
    expect(state()).toBe('dark/dark')
  })

  it('survives a localStorage that throws (read and write)', async () => {
    mockMatchMedia(false)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    render(
      <ThemeProvider defaultTheme="light">
        <Probe />
      </ThemeProvider>
    )
    expect(state()).toBe('light/light')
    await userEvent.click(screen.getByText('go dark'))
    expect(state()).toBe('dark/dark')
    expect(html).toHaveClass('dark')
  })

  it('persists the chosen theme under the storage key', async () => {
    mockMatchMedia(false)
    render(
      <ThemeProvider storageKey="k">
        <Probe />
      </ThemeProvider>
    )
    await userEvent.click(screen.getByText('go dark'))
    expect(localStorage.getItem('k')).toBe('dark')
  })

  it('follows the system theme while in system mode, and stops otherwise', async () => {
    const media = mockMatchMedia(false)
    render(
      <ThemeProvider defaultTheme="system">
        <Probe />
      </ThemeProvider>
    )
    expect(state()).toBe('system/light')
    expect(html).toHaveClass('light')

    act(() => media.setDark(true))
    expect(state()).toBe('system/dark')
    expect(html).toHaveClass('dark')
    expect(html).not.toHaveClass('light')

    await userEvent.click(screen.getByText('go light'))
    expect(media.listenerCount()).toBe(0)
    act(() => media.setDark(false))
    act(() => media.setDark(true))
    expect(state()).toBe('light/light')
  })

  it('sets the class and color-scheme on <html> and swaps them on change', async () => {
    mockMatchMedia(false)
    render(
      <ThemeProvider defaultTheme="light">
        <Probe />
      </ThemeProvider>
    )
    expect(html).toHaveClass('light')
    expect(html.style.colorScheme).toBe('light')

    await userEvent.click(screen.getByText('go dark'))
    expect(html).toHaveClass('dark')
    expect(html).not.toHaveClass('light')
    expect(html.style.colorScheme).toBe('dark')
  })

  it('renders on the server without error (no window access)', () => {
    // renderToString never runs effects, but the state initialisers do run.
    expect(() =>
      renderToString(
        <ThemeProvider defaultTheme="dark">
          <Probe />
        </ThemeProvider>
      )
    ).not.toThrow()
  })

  it('renders on the server when window is absent', () => {
    vi.stubGlobal('window', undefined)
    try {
      const out = renderToString(
        <ThemeProvider defaultTheme="system">
          <Probe />
        </ThemeProvider>
      )
      expect(out).toContain('system/light')
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
