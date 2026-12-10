# @astekgroup/react-shadcn-ui-template

A themeable React component library built on shadcn/ui, Radix and Tailwind CSS 4:
UI primitives, four layouts, four starter kits (dashboard, SaaS, e-commerce,
landing), shared pages (auth, settings, profile, errors) and a router factory.

The repository holds two things in one package:

- **the library**, published to GitHub Packages (built into `dist/`);
- **the showcase**, a Vite app that demonstrates it (built into
  `dist-showcase/`, never published).

Readers who install the package go to [Using the library](#using-the-library);
readers who work on this repository go to [Contributing](#contributing).

## Using the library

### Requirements

- React and React DOM 19 or later, React Router 7 or later (peer dependencies).
- A bundler that resolves `package.json#exports` (Vite, for example) and
  TypeScript with `moduleResolution: "bundler"`. The package is ESM only.
- Tailwind CSS 4 and `tw-animate-css` in your own project: the library ships
  Tailwind source (`styles.css`), not compiled CSS.

### Install from GitHub Packages

The package is private to the `@astekgroup` scope. Tell your package manager
where to find the scope, in a project `.npmrc`:

```ini
@astekgroup:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

The token is read from the environment: never write its value in a committed
file. Create a personal access token (classic) with the `read:packages` scope,
and export it in your shell or in your CI secrets:

```bash
export NODE_AUTH_TOKEN=<your token>
```

Then install the package and the libraries it expects from you:

```bash
pnpm add @astekgroup/react-shadcn-ui-template react react-dom react-router tw-animate-css
pnpm add -D tailwindcss @tailwindcss/vite
```

(`npm install` and `yarn add` work the same way with the same `.npmrc`.)

### Wire the styles

In the CSS file that is your Tailwind 4 entry (the one with
`@import 'tailwindcss'`):

```css
@import 'tailwindcss';
@import 'tw-animate-css';
@import '@astekgroup/react-shadcn-ui-template/styles.css';

/* Path relative to this CSS file: adjust it to your layout. */
@source '../node_modules/@astekgroup/react-shadcn-ui-template/dist';
```

- `styles.css` contains the `dark` variant, the mapping of the design tokens to
  Tailwind colors and radii, the animation keyframes and the base layer. It
  defines no brand color.
- `tw-animate-css` provides the `animate-in`, `fade-in`... utilities that the
  components use.
- `@source` makes Tailwind scan the compiled library for the utility classes it
  uses. Tailwind ignores `node_modules` by default. Some bundler plugins also
  pick up classes from the modules they bundle, so a Vite build can look fine
  without it; the Tailwind CLI and PostCSS do not, and the components then lose
  styles.

### Provide the design tokens

The library draws no color of its own: your application supplies the values of
these CSS custom properties, in light (`:root`) and dark (`.dark`), as complete
colors (for example `oklch(...)`).

| Token                                               | Used for                         |
| --------------------------------------------------- | -------------------------------- |
| `--radius`                                          | base corner radius (light only)  |
| `--background`, `--foreground`                      | page                             |
| `--card`, `--card-foreground`                       | cards                            |
| `--popover`, `--popover-foreground`                 | menus, popovers, toasts          |
| `--primary`, `--primary-foreground`                 | main actions                     |
| `--secondary`, `--secondary-foreground`             | secondary actions                |
| `--muted`, `--muted-foreground`                     | quiet surfaces and text          |
| `--accent`, `--accent-foreground`                   | hover and selected states        |
| `--destructive`                                     | errors, destructive actions      |
| `--border`, `--input`, `--ring`                     | borders, fields, focus ring      |
| `--chart-1` ... `--chart-5`                         | charts                           |
| `--sidebar`, `--sidebar-foreground`                 | sidebar surface and text         |
| `--sidebar-primary`, `--sidebar-primary-foreground` | sidebar highlight                |
| `--sidebar-accent`, `--sidebar-accent-foreground`   | sidebar hover and selected items |
| `--sidebar-border`, `--sidebar-ring`                | sidebar border and focus ring    |

All of them are read through `var(--token)`: define each one in `:root`, and
redefine in `.dark` the ones whose value changes. The complete neutral palette
the showcase uses is in [`src/index.css`](src/index.css); copy it as a
starting point. A minimal example:

```css
:root {
  --radius: 0.625rem;
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --primary: oklch(0.55 0.2 260);
  --primary-foreground: oklch(0.985 0 0);
  /* ...every other token of the table... */
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --primary: oklch(0.7 0.15 260);
  --primary-foreground: oklch(0.145 0 0);
  /* ...every other token of the table... */
}
```

A token you leave undefined makes the utilities that read it invalid (a
transparent background, for example): define all of them.

### Providers

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import {
  BrandProvider,
  ThemeProvider,
  createAppRouter,
} from '@astekgroup/react-shadcn-ui-template'
import './app.css' // your Tailwind entry

const router = createAppRouter() // or createAppRouter({ home: <Home /> })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="system" storageKey="my-app-theme">
      <BrandProvider brand={{ name: 'My product' }}>
        <RouterProvider router={router} />
      </BrandProvider>
    </ThemeProvider>
  </StrictMode>
)
```

- `ThemeProvider` stores the choice (`'light' | 'dark' | 'system'`) in
  `localStorage` under `storageKey` (default `vite-ui-theme`) and puts the
  `light` or `dark` class and `color-scheme` on `<html>`. Without it, theme
  switching silently does nothing and `Toaster` stays light. `useTheme()`
  returns `theme`, `resolvedTheme` (`'light' | 'dark'`: `'system'` resolved
  against the OS, and kept up to date when the OS changes) and `setTheme`.
- `BrandProvider` takes a partial `brand`: `name`, `logo`, `icon` and
  `homeHref` (default `'/'`). Layouts, `BrandMark` and the authentication
  pages show it; without it they show a neutral "Company".
- `StyleProvider` (and `useStyle`) is optional: no component of the library
  needs it, it only carries a `styleId` for your own code.
- Layouts, `BrandMark` and the pages use React Router links, so render them
  inside a router.

### Avoiding the flash of the wrong theme

`ThemeProvider` applies the theme after React mounts, so a dark-mode user can
see a white flash on load. Copy this blocking script into the `<head>` of your
`index.html`, before your app script. Two values must match your
`ThemeProvider`: the key (`vite-ui-theme` here) is its `storageKey`, and the
fallback (`'system'` here) is its `defaultTheme`: replace `'system'` with the
value of `defaultTheme` if you set another one.

```html
<script>
  ;(function () {
    try {
      var t = localStorage.getItem('vite-ui-theme')
      if (t !== 'light' && t !== 'dark' && t !== 'system') t = 'system'
      var dark =
        t === 'dark' ||
        (t === 'system' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches)
      var r = document.documentElement
      r.classList.add(dark ? 'dark' : 'light')
      r.style.colorScheme = dark ? 'dark' : 'light'
    } catch (e) {}
  })()
</script>
```

With a strict Content Security Policy (no `'unsafe-inline'` in `script-src`),
this inline script is blocked until you allow it: add its `'sha256-...'` hash
(recompute it whenever you edit the script) or a per-response `nonce`.

### Entry points

Everything is imported from the package name; nothing under `dist/` is
importable by path. The table is derived from `package.json#exports`.

| Entry point                                         | What it gives you                                                                                                                             | Example                                                                                         |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `@astekgroup/react-shadcn-ui-template`              | the app-building surface: providers, layouts, `createAppRouter`, `buildAppRoutes`, `cn`, `useIsMobile`, `KitManifest` and `KitRoute` types    | `import { ThemeProvider, createAppRouter } from '@astekgroup/react-shadcn-ui-template'`         |
| `@astekgroup/react-shadcn-ui-template/providers`    | `ThemeProvider`, `useTheme`, `StyleProvider`, `useStyle`, `useStyleFromParams`, `BrandProvider`, `useBrand`, `BrandMark`                      | `import { useBrand } from '@astekgroup/react-shadcn-ui-template/providers'`                     |
| `@astekgroup/react-shadcn-ui-template/layouts`      | `SidebarLayout`, `TopbarLayout`, `MinimalLayout`, `LandingLayout`, `KitLayoutResolver` and the layout types                                   | `import { SidebarLayout } from '@astekgroup/react-shadcn-ui-template/layouts'`                  |
| `@astekgroup/react-shadcn-ui-template/pages`        | `LoginPage`, `SignupPage`, `ForgotPasswordPage`, the settings and profile pages, `NotFoundPage`, `ServerErrorPage`, `PageHeader`, `PageShell` | `import { LoginPage } from '@astekgroup/react-shadcn-ui-template/pages'`                        |
| `@astekgroup/react-shadcn-ui-template/lib`          | `cn`, `createAppRouter`, `buildAppRoutes`                                                                                                     | `import { cn } from '@astekgroup/react-shadcn-ui-template/lib'`                                 |
| `@astekgroup/react-shadcn-ui-template/hooks/*`      | one hook per file (today `use-mobile`)                                                                                                        | `import { useIsMobile } from '@astekgroup/react-shadcn-ui-template/hooks/use-mobile'`           |
| `@astekgroup/react-shadcn-ui-template/kits/*`       | one starter kit per name: `dashboard`, `saas`, `ecommerce`, `landing` (its `manifest` and its pages)                                          | `import { manifest, DashboardHome } from '@astekgroup/react-shadcn-ui-template/kits/dashboard'` |
| `@astekgroup/react-shadcn-ui-template/ui/*`         | one shadcn UI primitive per file (`button`, `dialog`, `table`, `sidebar`, `sonner`...)                                                        | `import { Button } from '@astekgroup/react-shadcn-ui-template/ui/button'`                       |
| `@astekgroup/react-shadcn-ui-template/styles.css`   | the Tailwind source described in [Wire the styles](#wire-the-styles)                                                                          | `@import '@astekgroup/react-shadcn-ui-template/styles.css';`                                    |
| `@astekgroup/react-shadcn-ui-template/package.json` | the package manifest                                                                                                                          | `import pkg from '@astekgroup/react-shadcn-ui-template/package.json' with { type: 'json' }`     |

### Known limits

- **Kits and demonstration pages are not configurable.** The kit pages
  (dashboard, SaaS, e-commerce, landing) and the shared pages render fixed
  English copy and mock data. You can mount them, wrap them or take them as a
  model; you cannot change their content through props. The layouts, the
  providers and the UI primitives are the reusable part.
- **Single-page applications only.** Most files of `dist/` carry no
  `'use client'` directive (14 of them keep it), the providers use React state
  and context, and nothing has been tested with React Server Components or a
  server framework. Use the library from client-rendered code (Vite, for
  example).
- **Types do not resolve under `node16` / `nodenext`.** The declaration files
  contain relative imports without file extension, which those resolution modes
  reject (the `attw` check of this repository reports it and ignores that rule
  for now). With `moduleResolution: "bundler"` the types resolve.
- **Visual variations stay in the showcase.** The `?style=` variations of the
  showcase (React Bits, Magic UI, Aceternity, Animate UI) are not exported;
  `StyleProvider` only carries the selected id.
- **Private package.** Installing it needs a token with `read:packages` on the
  organization's packages.

## Contributing

### Where things live

| Path                                                | What                                                                                                                    |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `src/` (except `showcase/`)                         | the library: providers, layouts, kits, pages, UI primitives, router factory. Built by `vite.lib.config.ts` into `dist/` |
| `src/index.ts`                                      | the root entry; the other entry points are the folders mapped by `package.json#exports`                                 |
| `src/styles.css`                                    | the design-system primitives, shipped raw as `dist/styles.css`                                                          |
| `src/index.css`                                     | the showcase's own Tailwind entry, with the neutral token values                                                        |
| `src/showcase/`                                     | the showcase app (routes, gallery, "Get Started" assistant). Never published                                            |
| `src/main.tsx`, `src/App.tsx`, `src/lib/router.tsx` | showcase entry points, excluded from the library build                                                                  |
| `tests/`, `src/**/*.test.tsx`                       | unit, component and contract tests (Vitest)                                                                             |
| `e2e/`                                              | smoke test of the built showcase (Playwright and axe)                                                                   |
| `scripts/`                                          | package checks (`check-dist.ts`, `check-pkg.ts`, `check-release-tag.ts`) and the template of the consumption test       |

**Rule: nothing from `src/showcase` may end up in the published code.** The
library must not import the showcase, statically or with `import()`: ESLint
rejects it, and `pnpm check:pkg` fails if a file of `dist/` mentions it.

### Prerequisites

- Node.js 22.22.0 or later (`.nvmrc`; the scripts run TypeScript files
  directly with Node).
- pnpm, in the version of the `packageManager` field of `package.json`
  (`corepack enable` selects it).
- For the smoke test, the Playwright browser: `pnpm exec playwright install chromium`.

```bash
pnpm install --frozen-lockfile
pnpm dev          # showcase dev server, http://localhost:5173
```

### Commands

| Command             | What it does                                                                                              |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| `pnpm dev`          | Vite dev server of the showcase                                                                           |
| `pnpm build`        | `tsc -b`, then builds the showcase into `dist-showcase/`                                                  |
| `pnpm build:lib`    | builds the library into `dist/` (also run by `prepublishOnly`)                                            |
| `pnpm preview`      | serves the built showcase                                                                                 |
| `pnpm format`       | Prettier, writes                                                                                          |
| `pnpm format:check` | Prettier, checks (code, Markdown, config)                                                                 |
| `pnpm lint`         | ESLint with typed rules and `jsx-a11y`; no warning allowed                                                |
| `pnpm type-check`   | `tsc -b` and the library project (`tsconfig.lib.json`)                                                    |
| `pnpm test`         | Vitest: unit, component and contract tests                                                                |
| `pnpm check:dist`   | contract guards on an existing `dist/` (no showcase leak, every export target exists)                     |
| `pnpm check:pkg`    | builds the library, then guards, `publint`, `attw` and a consumption test of the packed tarball           |
| `pnpm smoke`        | Playwright and axe on the built showcase (needs `pnpm build` first), port 4183, `SMOKE_PORT` to change it |
| `pnpm changeset`    | describes a consumer-visible change for the changelog                                                     |

### The oracle

```bash
pnpm verify
```

runs, in this order and stopping at the first failure: `format:check`, `lint`,
`type-check`, `test`, `build`, `check:pkg`, `smoke`. It is what the CI
(`.github/workflows/ci.yml`) runs on every pull request and on `main`, and what
the publication workflow requires. A change is done when it passes.

Git hooks (Husky) format and lint the staged files and check the commit message
with commitlint (`commitlint.config.js`: conventional types, optional scope,
header of 100 characters at most).

### Releasing

Versions, changelog, tag and publication follow [RELEASING.md](RELEASING.md).
Any change a consumer of `dist/` can see needs a changeset (`pnpm changeset`).

### Adding a shadcn component

```bash
pnpm dlx shadcn@latest add <component>
```

The component lands in `src/components/ui/` (configuration in
`components.json`) and becomes importable as `.../ui/<component>` without
changing `package.json`. Run `pnpm verify`: the root export snapshot and the
package checks tell you whether the public surface moved, and the change then
needs a changeset.

## License

MIT
