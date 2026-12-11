import { isValidElement } from 'react'
import type { RouteObject } from 'react-router'
import { describe, expect, it } from 'vitest'
import { buildAppRoutes, createAppRouter } from './create-router'

const topPaths = (routes: RouteObject[]) => routes.map((r) => r.path)

function allPaths(routes: RouteObject[], base = ''): string[] {
  return routes.flatMap((r) => {
    const here = r.index
      ? base || '/'
      : `${base}/${r.path ?? ''}`.replace(/\/+/g, '/').replace(/(.)\/$/, '$1')
    return [here, ...allPaths(r.children ?? [], r.index ? base : here)]
  })
}

describe('buildAppRoutes', () => {
  it('declares the kit, auth, error and catch-all routes in order', () => {
    expect(topPaths(buildAppRoutes())).toEqual([
      '/',
      '/kit/dashboard',
      '/kit/saas',
      '/kit/ecommerce',
      '/kit/landing',
      '/auth',
      '/error',
      '*',
    ])
  })

  it('exposes the expected leaf paths', () => {
    const paths = allPaths(buildAppRoutes())
    for (const expected of [
      '/kit/dashboard',
      '/kit/dashboard/analytics',
      '/kit/dashboard/reports',
      '/kit/dashboard/settings',
      '/kit/dashboard/settings/profile',
      '/kit/dashboard/settings/notifications',
      '/kit/dashboard/profile',
      '/kit/saas/users',
      '/kit/saas/billing',
      '/kit/saas/onboarding',
      '/kit/saas/features',
      '/kit/ecommerce/product/:id',
      '/kit/ecommerce/cart',
      '/kit/ecommerce/orders',
      '/kit/landing',
      '/auth/login',
      '/auth/signup',
      '/auth/forgot-password',
      '/error/404',
      '/error/500',
    ]) {
      expect(paths).toContain(expected)
    }
  })

  it('omits the home route when includeHome is false', () => {
    const routes = buildAppRoutes({ includeHome: false })
    expect(topPaths(routes)).not.toContain('/')
    expect(routes).toHaveLength(7)
  })

  it('uses the given home element instead of the default redirect', () => {
    const home = <p>my home</p>
    const [first] = buildAppRoutes({ home })
    expect(first.path).toBe('/')
    expect(first.element).toBe(home)
  })

  it('redirects / to the dashboard kit by default', () => {
    const [first] = buildAppRoutes()
    expect(isValidElement(first.element)).toBe(true)
    expect((first.element as { props: { to: string } }).props.to).toBe(
      '/kit/dashboard'
    )
  })

  it('ignores home when includeHome is false', () => {
    const routes = buildAppRoutes({ home: <p>x</p>, includeHome: false })
    expect(topPaths(routes)).not.toContain('/')
  })
})

describe('createAppRouter', () => {
  it('builds a router matching the shared routes', () => {
    const router = createAppRouter()
    expect(router.routes.map((r) => r.path)).toEqual(topPaths(buildAppRoutes()))
    router.dispose()
  })

  it('forwards basename and includeHome', () => {
    const router = createAppRouter({ basename: '/app', includeHome: false })
    expect(router.basename).toBe('/app')
    expect(router.routes.map((r) => r.path)).not.toContain('/')
    router.dispose()
  })
})
