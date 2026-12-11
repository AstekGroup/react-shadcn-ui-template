# @astekgroup/react-shadcn-ui-template

## 3.0.1

### Patch Changes

Consumer-visible changes:

- The published `MinimalLayout` no longer renders a "Showcase" back button (it pointed at a route of the unpublished showcase). The showcase router now injects it itself.
- `Toaster` now follows the theme of the library and therefore requires the library `ThemeProvider` (it used to read `next-themes`, whose provider the library never mounts, so it ignored the user's explicit choice). Render it inside `ThemeProvider`: without it, `Toaster` stays on the light theme.
- `zod`, `@hookform/resolvers` and `next-themes` are no longer dependencies: nothing in the library imported them. Add them to your own project if you use them.
- The account menu trigger of `SidebarLayout` and `TopbarLayout` is named "Open account menu for JD" (after the initials shown in the avatar): tests can query it by that name. The mobile menu button of `TopbarLayout` is named "Open navigation menu".
- `useIsMobile` reads the viewport with `useSyncExternalStore`: it returns `false` on the server and during hydration, and the real value on the first client render instead of one render later.
- The footer links of `LandingLayout` point to `#privacy`, `#terms` and `#contact` instead of `#`.
- The `exports` of `package.json` gain a `default` condition next to `import` and `types`, so tools that do not know the `import` condition still resolve the entry points.

Fixes:

- Color tokens are used as `var(--token)` instead of `hsl(var(--token))`: the tokens are complete oklch colors, so the `hsl()` wrapper produced invalid values (black chart bars, sidebar outline ring and border stop).
- The authentication pages (login, signup, forgot password) show the brand given to `BrandProvider` instead of a fixed "A" square.
- The account menu trigger is a focusable `Button` with an accessible name (it was a bare `Avatar`, unreachable with the keyboard).
- Icon-only buttons and controls of the kits have accessible names (cart quantity and removal, product gallery thumbnails, onboarding progress, usage meter); gallery thumbnails expose `aria-pressed`.
- `PaginationLink` renders its `children` explicitly.
- `ThemeProvider` no longer crashes on server render, follows OS theme changes in `system` mode, ignores an invalid stored value, sets `color-scheme` and exposes `resolvedTheme`.
- The showcase has an anti-flash theme script (documented), and `pnpm type-check` really checks the sources.
- Library code can no longer import the showcase, statically or through a dynamic `import()`.

## 3.0.0

First release of the template as a consumable, themeable component library (4 starter kits, 4 layouts, shared pages).
