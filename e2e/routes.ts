import type { RouteObject } from 'react-router'
// The route table of the showcase app, the very one the app uses (it embeds
// buildAppRoutes of the library). Playwright's TypeScript loader resolves the
// "@/" alias from tsconfig.json; the lazy page imports are never evaluated.
import { showcaseRoutes } from '../src/showcase/routes'
import { styleVariants } from '../src/styles/registry'

/** A path that matches no route: it must render the library 404 page. */
export const UNKNOWN_PATH = '/this/route/does/not/exist'

/** Concrete values for route params, since a test must visit a real URL. */
const PARAM_SAMPLES: Record<string, string[]> = {
  id: ['1'],
  // A wrong id redirects: the smoke test checks that the final path is the
  // requested one, so a renamed layout is noticed.
  layoutId: ['sidebar', 'topbar', 'landing', 'minimal'],
  styleId: Object.keys(styleVariants),
}

/**
 * Concrete URL path of every page of the showcase app, derived from the route
 * table: nothing is copied here, so a new route is visited as soon as it
 * exists. Catch-all routes are excluded (see UNKNOWN_PATH).
 */
export function loadRoutes(): string[] {
  return [...new Set(leafPaths(showcaseRoutes, '').flatMap(fill))]
}

function join(base: string, path = '') {
  if (path.startsWith('/')) return path
  return [base, path].filter(Boolean).join('/').replace(/\/+/g, '/')
}

function leafPaths(routes: RouteObject[], base: string): string[] {
  return routes.flatMap((route) => {
    if (route.path === '*') return []
    const here = route.index ? base : join(base, route.path)
    const children = route.children ?? []
    const hasIndex = children.some((c) => c.index)
    if (children.length === 0 || hasIndex) {
      return [here || '/', ...leafPaths(children, here)]
    }
    return leafPaths(children, here)
  })
}

function fill(path: string): string[] {
  const match = /:([A-Za-z]+)/.exec(path)
  if (!match) return [path]
  const values = PARAM_SAMPLES[match[1]]
  if (!values)
    throw new Error(`No sample for route param ":${match[1]}" in ${path}`)
  return values.flatMap((v) => fill(path.replace(match[0], v)))
}
