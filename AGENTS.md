# AGENTS.md

Guide for coding agents working in this repository. Humans: see
[README.md](README.md) (usage and contribution) and [RELEASING.md](RELEASING.md).

## Purpose

`@astekgroup/react-shadcn-ui-template` is a themeable React component library
(UI primitives, layouts, starter kits, shared pages, router factory) published
to GitHub Packages. The same package holds a showcase app that demonstrates it.
The showcase is never published.

Stack: React 19, Vite (library build and showcase), Tailwind CSS 4, shadcn/ui
and Radix, TypeScript, Vitest, Playwright. Exact versions are in
`package.json`; do not copy them into prose.

## Map of `src/`

| Path                                                 | What                                                          |
| ---------------------------------------------------- | ------------------------------------------------------------- |
| `index.ts`                                           | root entry of the library                                     |
| `components/ui/`                                     | shadcn primitives (`.../ui/<name>` entry points)              |
| `components/`                                        | theme and brand providers, brand mark, mode toggle, widgets   |
| `layouts/`                                           | sidebar, topbar, minimal, landing layouts and kit resolver    |
| `kits/`                                              | dashboard, saas, ecommerce, landing kits (manifest and pages) |
| `pages/`                                             | shared pages: auth, settings, profile, errors                 |
| `providers/`                                         | re-exports of the providers                                   |
| `lib/`                                               | `cn`, `createAppRouter` / `buildAppRoutes`                    |
| `hooks/`                                             | hooks (`hooks/*` entry points)                                |
| `styles/`                                            | `StyleProvider` and the showcase's visual variations          |
| `styles.css`                                         | design-system primitives shipped raw as `dist/styles.css`     |
| `showcase/`, `main.tsx`, `App.tsx`, `lib/router.tsx` | the showcase app, not published                               |
| `index.css`                                          | the showcase's Tailwind entry and neutral token values        |

Outside `src/`: `tests/` (contract tests, setup), `e2e/` (Playwright smoke
test and the axe exceptions table), `scripts/` (package checks and the
consumption test template), `.github/workflows/` (`ci.yml`, `publish.yml`),
`.changeset/`. Alias: `@/*` is `src/*`.

## Commands

```bash
pnpm install --frozen-lockfile
pnpm dev            # showcase dev server
pnpm format         # Prettier, writes (pnpm format:check only checks)
pnpm lint           # ESLint, zero warnings allowed
pnpm type-check     # tsc -b and tsconfig.lib.json
pnpm test           # Vitest
pnpm build          # showcase build into dist-showcase/
pnpm build:lib      # library build into dist/
pnpm check:pkg      # build:lib, dist guards, publint, attw, consumption test
pnpm smoke          # Playwright and axe on dist-showcase/ (port 4183, SMOKE_PORT)
pnpm changeset      # describe a consumer-visible change
```

Node 22.22.0 or later, pnpm at the `packageManager` version. The smoke test
needs `pnpm exec playwright install chromium` once. Another process may use
port 4173 on a developer machine: never start a preview server on it.

## The oracle

Before handing work back, run **`pnpm verify`** (`format:check`, `lint`,
`type-check`, `test`, `build`, `check:pkg`, `smoke`, stopping at the first
failure) and report its real result. It is what CI runs. If a check is red,
fix the cause; do not weaken a check, relax a rule or add an exclusion to get
it green. A new check must be seen failing on the defect it guards before it
is trusted.

Commits follow `commitlint.config.js` (conventional types, optional scope,
lower-case subject, header of 100 characters at most); hooks run on commit:
never bypass them.

## Rules not to break

- **Export contract.** The public surface is `package.json#exports` and
  `src/index.ts`. Do not rename or remove an export, a component or a prop
  without a deliberate, announced change. `tests/contract/root-exports.snap.txt`
  and `pnpm check:dist` guard it; a consumer-visible change needs a changeset.
- **`src/styles.css` carries no brand value.** Colors come from tokens the
  consumer defines (`:root` and `.dark`). Use theme utilities (`bg-primary`,
  `text-foreground`) with `var(--token)`; never `hsl(var(--token))`, the
  tokens are complete oklch colors.
- **Build externals.** `vite.lib.config.ts` keeps every peer and runtime
  dependency external. A new runtime import must be declared in
  `dependencies` (or peer dependencies), or the published package breaks.
- **No import of the showcase from library code.** Nothing under
  `src/showcase` (nor `lib/router.tsx`, `main.tsx`) may be imported by
  published code, statically or with `import()`. ESLint and `check:dist`
  enforce it.
- **Accessibility exceptions only shrink.** `e2e/a11y-exceptions.ts` lists the
  known axe violations the smoke test tolerates. Remove an entry when you fix
  its cause (an entry that no longer matches fails the test). Do not add or
  widen one unless the violation cannot be fixed without changing rendering,
  and then keep it as narrow as possible (rule, selector, route, scheme) with a
  reason.
- **Do not hand-edit `src/components/ui/`** beyond what the library needs;
  add components with the shadcn CLI.
- **Format.** No semicolons, single quotes, Prettier decides the rest.
- **English** for code, comments and documentation.

## Reserved for humans

Do not do these; prepare the work and say what remains:

- creating a release or a tag, publishing to GitHub Packages, re-running or
  editing the publication workflow's behaviour (see `RELEASING.md`);
- creating, reading out or changing secrets and tokens (`NODE_AUTH_TOKEN`,
  `.npmrc` credentials, repository secrets); never print one;
- installing the Renovate app, changing repository or branch settings;
- merging to or pushing on `main`.

## Reference documentation

- shadcn/ui: https://ui.shadcn.com/docs (components, theming, CLI)
- Tailwind CSS 4: https://tailwindcss.com/docs
- Radix primitives: https://www.radix-ui.com/primitives/docs
- React Router: https://reactrouter.com
- Vite: https://vite.dev/guide/
- Vitest: https://vitest.dev/guide/ ; Testing Library: https://testing-library.com/docs/
- Playwright: https://playwright.dev/docs/intro ; axe: https://www.deque.com/axe/
- Changesets: https://github.com/changesets/changesets/blob/main/docs/intro-to-using-changesets.md
- GitHub Packages (npm): https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry
