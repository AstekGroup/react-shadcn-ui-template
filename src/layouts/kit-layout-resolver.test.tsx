import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { mockMatchMedia } from '../../tests/match-media'
import { ThemeProvider } from '@/components/theme-provider'
import { KitLayoutResolver } from './kit-layout-resolver'

function renderKit(kitId: string, url = '/') {
  mockMatchMedia(false)
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path="/" element={<KitLayoutResolver kitId={kitId} />}>
            <Route index element={<p>page content</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  )
}

describe('KitLayoutResolver', () => {
  it('renders a known kit inside its default layout with the kit title', () => {
    renderKit('dashboard')
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
    expect(screen.getByText('page content')).toBeVisible()
    // The dashboard kit defaults to the sidebar layout.
    expect(
      screen.getByRole('button', { name: 'Open account menu for JD' })
    ).toBeVisible()
  })

  it('shows the kit navigation', () => {
    renderKit('dashboard')
    expect(screen.getByRole('link', { name: 'Analytics' })).toHaveAttribute(
      'href',
      '/kit/dashboard/analytics'
    )
  })

  it('honours a valid ?layout= override', () => {
    renderKit('dashboard', '/?layout=landing')
    // The landing layout has a footer, the sidebar one does not.
    expect(screen.getByRole('contentinfo')).toBeVisible()
  })

  it('ignores an unknown ?layout= and keeps the kit default', () => {
    renderKit('dashboard', '/?layout=nope')
    expect(screen.queryByRole('contentinfo')).toBeNull()
    expect(
      screen.getByRole('button', { name: 'Open account menu for JD' })
    ).toBeVisible()
  })

  it('reports an unknown kit instead of throwing', () => {
    renderKit('ghost')
    expect(screen.getByText('Kit not found: ghost')).toBeVisible()
    expect(screen.queryByText('page content')).toBeNull()
  })
})
