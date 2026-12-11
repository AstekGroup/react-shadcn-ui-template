import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { mockMatchMedia } from '../../tests/match-media'
import { ThemeProvider } from '@/components/theme-provider'
import { SidebarLayout } from './sidebar-layout'
import { TopbarLayout } from './topbar-layout'
import type { LayoutProps } from './types'

const nav: LayoutProps['nav'] = [
  { label: 'Main', items: [{ title: 'Overview', url: '/overview' }] },
]

describe.each([
  ['SidebarLayout', SidebarLayout],
  ['TopbarLayout', TopbarLayout],
])('%s', (_name, Layout) => {
  function setup() {
    mockMatchMedia(false)
    return render(
      <ThemeProvider>
        <MemoryRouter>
          <Layout nav={nav} title="Kit title">
            <p>body</p>
          </Layout>
        </MemoryRouter>
      </ThemeProvider>
    )
  }

  it('renders the title, the navigation and the children', () => {
    setup()
    expect(screen.getByRole('heading', { name: 'Kit title' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'href',
      '/overview'
    )
    expect(screen.getByText('body')).toBeVisible()
  })

  it('exposes the account menu trigger as a named button', async () => {
    setup()
    const trigger = screen.getByRole('button', {
      name: 'Open account menu for JD',
    })
    expect(trigger).toBeVisible()
    await userEvent.click(trigger)
    expect(
      await screen.findByRole('menuitem', { name: 'Profile' })
    ).toBeVisible()
  })

  it('opens the account menu from the keyboard', async () => {
    setup()
    const trigger = screen.getByRole('button', {
      name: 'Open account menu for JD',
    })
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByRole('menu')).toBeVisible()
  })

  it('has no unnamed button', () => {
    setup()
    for (const button of screen.getAllByRole('button')) {
      expect(button, button.outerHTML).toHaveAccessibleName()
    }
  })
})
