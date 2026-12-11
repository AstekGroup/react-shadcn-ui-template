/**
 * Accessibility violations (axe, impact serious or critical) that are known
 * and NOT fixed in lot 1, because fixing them changes the rendering (colour
 * tokens) or the behaviour (a new tab stop, a new DOM element) of the library
 * or of the showcase. Everything that could be fixed without changing the API,
 * the rendering or the behaviour was fixed (names of icon buttons and links,
 * progress bars, ...).
 *
 * Every entry is narrow (rule + selector + route + colour scheme) and names
 * the lot that lifts it. An exception that no longer matches anything fails
 * the smoke test, so this table cannot rot.
 */
export interface A11yException {
  rule: string
  /** Substring of the axe target selector of the offending node. */
  selector: string
  /** Route (exact) the exception applies to. */
  route: string
  /** Colour schemes in which the violation is observed. */
  schemes: ('light' | 'dark')[]
  reason: string
  /** The lot that will remove the exception. */
  liftedBy: string
}

const CONTRAST =
  'Text colour below the WCAG AA ratio (4.5:1) on its background; fixing it means changing a colour token or utility, i.e. the rendering.'
const MUTED =
  'text-muted-foreground on bg-muted measures 4.34:1 (AA needs 4.5:1): the token itself must be darkened, which changes the rendering of every consumer.'
const LOT = 'design tokens and contrast lot (not yet scheduled)'
const A11Y_LOT = 'accessibility behaviour lot (not yet scheduled)'

const KITS_WITH_SETTINGS = ['dashboard', 'saas', 'ecommerce']
const ALL_SCHEMES: A11yException['schemes'] = ['light', 'dark']

const contrast = (
  route: string,
  selector: string,
  schemes: A11yException['schemes'],
  reason = CONTRAST
): A11yException => ({
  rule: 'color-contrast',
  route,
  selector,
  schemes,
  reason,
  liftedBy: LOT,
})

// Settings tabs: the routed page is not wrapped in a tab panel, so the
// aria-controls of the active tab points to nothing. Fixing it means wrapping
// the <Outlet /> of SettingsLayout in TabsContent: a new tabpanel element (and
// tab stop) in every consumer. Only the active tab is reported, hence one
// entry per route; the radix id prefix is generated, so only the suffix is
// matched.
const settingsTabs = KITS_WITH_SETTINGS.flatMap((kit) =>
  [
    ['', 'general'],
    ['/profile', 'profile'],
    ['/notifications', 'notifications'],
  ].map(([path, tab]): A11yException => ({
    rule: 'aria-valid-attr-value',
    route: `/kit/${kit}/settings${path}`,
    selector: `-trigger-${tab}`,
    schemes: ALL_SCHEMES,
    reason:
      'aria-controls of the active settings tab references a tab panel that does not exist (the routed page is not wrapped in TabsContent): adding it adds a tabpanel and a tab stop to every consumer.',
    liftedBy: A11Y_LOT,
  }))
)

// Scrollable <main> of SidebarLayout and TopbarLayout: keyboard users cannot
// scroll it unless it is focusable. Fixing it means tabIndex={0} on <main>,
// i.e. a new tab stop and focus ring in every consumer application. Only the
// profile page is tall enough to overflow at the viewport of the smoke test.
const scrollableMain = KITS_WITH_SETTINGS.map((kit): A11yException => ({
  rule: 'scrollable-region-focusable',
  route: `/kit/${kit}/profile`,
  selector: 'main',
  schemes: ALL_SCHEMES,
  reason:
    'The scrollable <main> of the layout is not keyboard focusable: making it focusable adds a tab stop and a focus ring to every consumer application.',
  liftedBy: A11Y_LOT,
}))

export const A11Y_EXCEPTIONS: A11yException[] = [
  ...settingsTabs,
  ...scrollableMain,
  contrast('/showcase/layouts', '.bg-muted.px-2.py-1', ['light'], MUTED),
  contrast('/showcase/get-started', '.text-violet-500', ['light', 'dark']),
  contrast('/showcase/get-started', '.text-pink-500', ['light']),
  contrast('/showcase/get-started', '.text-cyan-500', ['light']),
  contrast('/showcase/get-started', '.text-amber-500', ['light']),
  contrast('/showcase/layouts/sidebar', '.text-emerald-600', ['light']),
  contrast('/showcase/layouts/topbar', '.text-emerald-600', ['light']),
  contrast('/showcase/styles/animate-ui', '.bg-emerald-600', ['light', 'dark']),
  contrast('/showcase/styles/animate-ui', '.bg-violet-600', ['dark']),
  contrast(
    '/showcase/styles/default',
    '.text-destructive > .justify-items-start',
    ['light'],
    'text-muted-foreground inside a destructive alert measures 4.49:1 (AA needs 4.5:1): a token change.'
  ),
  contrast('/kit/ecommerce', '.text-green-600', ['light']),
  contrast('/kit/ecommerce/cart', '.w-16.bg-muted.h-16', ['light'], MUTED),
  contrast(
    '/kit/ecommerce/product/1',
    '.flex-col.gap-2.flex > span',
    ['light'],
    MUTED
  ),
  contrast('/kit/ecommerce/product/1', '.text-green-600', ['light']),
  contrast('/kit/saas', '.text-red-500.tabular-nums', ['light']),
  contrast('/kit/saas', '.text-green-500.tabular-nums', ['light']),
  contrast('/kit/saas/features', '.text-red-500', ['light']),
  contrast('/kit/saas/features', '.text-green-500.tabular-nums', ['light']),
  contrast(
    '/kit/saas/onboarding',
    '> .space-y-1 > p:nth-child(2)',
    ['light'],
    'text-muted-foreground on bg-primary/5 measures 4.27:1 (AA needs 4.5:1): a token change.'
  ),
]
