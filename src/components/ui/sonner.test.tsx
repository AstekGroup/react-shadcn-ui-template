import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { describe, expect, it } from 'vitest'
import { mockMatchMedia } from '../../../tests/match-media'
import { ThemeProvider, useTheme } from '@/components/theme-provider'
import { Toaster } from './sonner'

function Switch() {
  const { setTheme } = useTheme()
  return <button onClick={() => setTheme('dark')}>dark</button>
}

const toaster = () => document.querySelector('[data-sonner-toaster]')

async function showToast() {
  act(() => {
    toast('hello')
  })
  await screen.findByText('hello')
}

describe('Toaster', () => {
  it('follows the resolved theme of the ThemeProvider', async () => {
    mockMatchMedia(false)
    render(
      <ThemeProvider defaultTheme="light">
        <Switch />
        <Toaster />
      </ThemeProvider>
    )
    await showToast()
    expect(toaster()).toHaveAttribute('data-sonner-theme', 'light')
    await userEvent.click(screen.getByText('dark'))
    expect(toaster()).toHaveAttribute('data-sonner-theme', 'dark')
  })

  it('resolves system to the OS preference', async () => {
    mockMatchMedia(true)
    render(
      <ThemeProvider defaultTheme="system">
        <Toaster />
      </ThemeProvider>
    )
    await showToast()
    expect(toaster()).toHaveAttribute('data-sonner-theme', 'dark')
  })
})
