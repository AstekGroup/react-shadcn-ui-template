import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { BrandMark } from './brand-mark'
import { BrandProvider, useBrand } from './brand-provider'

function renderMark(brand?: Parameters<typeof BrandProvider>[0]['brand']) {
  return render(
    <MemoryRouter>
      <BrandProvider brand={brand}>
        <BrandMark />
      </BrandProvider>
    </MemoryRouter>
  )
}

describe('BrandProvider / useBrand', () => {
  it('exposes a neutral default brand without any provider', () => {
    let seen: ReturnType<typeof useBrand> | undefined
    function Probe() {
      seen = useBrand()
      return null
    }
    render(<Probe />)
    expect(seen).toEqual({ name: 'Company', homeHref: '/' })
  })

  it('merges a partial brand over the defaults', () => {
    let seen: ReturnType<typeof useBrand> | undefined
    function Probe() {
      seen = useBrand()
      return null
    }
    render(
      <BrandProvider brand={{ name: 'Acme' }}>
        <Probe />
      </BrandProvider>
    )
    expect(seen).toMatchObject({ name: 'Acme', homeHref: '/' })
  })
})

describe('BrandMark', () => {
  it('shows the neutral default brand as a link to the home', () => {
    render(
      <MemoryRouter>
        <BrandMark />
      </MemoryRouter>
    )
    const link = screen.getByRole('link', { name: 'Company' })
    expect(link).toHaveAttribute('href', '/')
    expect(link).toHaveTextContent('Company')
  })

  it('shows the provided name, icon and home link', () => {
    renderMark({
      name: 'Acme',
      homeHref: '/start',
      icon: <svg data-testid="icon" />,
    })
    const link = screen.getByRole('link', { name: 'Acme' })
    expect(link).toHaveAttribute('href', '/start')
    expect(screen.getByTestId('icon')).toBeInTheDocument()
    expect(link).toHaveTextContent('Acme')
  })

  it('prefers the full logo over icon and name', () => {
    renderMark({
      name: 'Acme',
      logo: <img alt="" data-testid="logo" src="data:," />,
      icon: <svg data-testid="icon" />,
    })
    expect(screen.getByTestId('logo')).toBeInTheDocument()
    expect(screen.queryByTestId('icon')).toBeNull()
    // The accessible name still comes from the brand name.
    expect(screen.getByRole('link', { name: 'Acme' })).toBeInTheDocument()
  })
})
