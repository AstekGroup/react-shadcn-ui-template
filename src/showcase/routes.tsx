/**
 * Route table of the showcase app (app-only, not published). Kept free of
 * any router instance so tests can read it without a DOM.
 */
import { lazy } from 'react'
import type { RouteObject } from 'react-router'
import { buildAppRoutes } from '@/lib/create-router'
import { ShowcaseBackLinkOutlet } from './components/back-to-showcase'

// Showcase shell (app-only — not part of the published library)
const ShowcaseHome = lazy(() =>
  import('./showcase-home').then((m) => ({ default: m.ShowcaseHome }))
)
const ShowcaseLayout = lazy(() =>
  import('./showcase-layout').then((m) => ({
    default: m.ShowcaseLayout,
  }))
)
const LayoutsShowcase = lazy(() =>
  import('./layouts-showcase').then((m) => ({
    default: m.LayoutsShowcase,
  }))
)
const LayoutPreview = lazy(() =>
  import('./layout-preview').then((m) => ({
    default: m.LayoutPreview,
  }))
)
const StylesShowcase = lazy(() =>
  import('./styles-showcase').then((m) => ({
    default: m.StylesShowcase,
  }))
)
const StylePreview = lazy(() =>
  import('./style-preview').then((m) => ({ default: m.StylePreview }))
)
const GetStarted = lazy(() =>
  import('./get-started').then((m) => ({ default: m.GetStarted }))
)

export const showcaseRoutes: RouteObject[] = [
  {
    path: '/',
    element: <ShowcaseLayout />,
    children: [
      { index: true, element: <ShowcaseHome /> },
      { path: 'showcase/layouts', element: <LayoutsShowcase /> },
      { path: 'showcase/styles', element: <StylesShowcase /> },
      { path: 'showcase/get-started', element: <GetStarted /> },
    ],
  },
  // Layout previews (standalone, outside ShowcaseLayout)
  { path: '/showcase/layouts/:layoutId', element: <LayoutPreview /> },
  // Style previews (standalone, outside ShowcaseLayout)
  { path: '/showcase/styles/:styleId', element: <StylePreview /> },
  // Shared template routes (kits, auth, settings, profile, errors, catch-all).
  // Single source of truth — also published via the library's createAppRouter.
  // The "Showcase" button is injected here so the published layouts stay
  // free of any showcase code.
  {
    element: <ShowcaseBackLinkOutlet />,
    children: buildAppRoutes({ includeHome: false }),
  },
]
