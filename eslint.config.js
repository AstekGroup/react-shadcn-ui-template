import js from '@eslint/js'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
  globalIgnores([
    'dist',
    'dist-showcase',
    'coverage',
    'playwright-report',
    'test-results',
    'blob-report',
    // Template of the throwaway project of check:pkg: it is type-checked and
    // built there, against the packed tarball, not in this repository.
    'scripts/consumer',
  ]),
  {
    // The showcase is app-only (not published): the library code must never
    // depend on it, otherwise it leaks into dist/.
    files: ['**/*.{ts,tsx}'],
    // e2e/ reads the showcase route table to know which pages to visit.
    ignores: [
      'src/showcase/**',
      'src/lib/router.tsx',
      'src/main.tsx',
      'e2e/**',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^@/showcase(/|$))|((^|/)showcase(/|$))',
              message:
                'src/showcase is app-only and not published: do not import it from library code.',
            },
          ],
        },
      ],
      // no-restricted-imports does not see import() expressions nor
      // typeof import('...') types: cover them with a syntax selector.
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'ImportExpression[source.value=/(^@\\/showcase(\\/|$))|((^|\\/)showcase(\\/|$))/]',
          message:
            'src/showcase is app-only and not published: do not import it from library code.',
        },
        {
          selector:
            'TSImportType[argument.literal.value=/(^@\\/showcase(\\/|$))|((^|\\/)showcase(\\/|$))/]',
          message:
            'src/showcase is app-only and not published: do not import it from library code.',
        },
      ],
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      jsxA11y.flatConfigs.recommended,
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      'react-refresh/only-export-components': [
        'error',
        { allowConstantExport: true },
      ],
    },
  },
  {
    // Fast refresh only matters for dev HMR. These files structurally export
    // more than components, and the exported names are part of the public API
    // (src/index.ts, package.json#exports) so they cannot be split:
    //  - src/components/ui: generated shadcn primitives export their cva
    //    variants (buttonVariants, ...) and hooks next to the components;
    //  - providers: the context hook lives next to its provider;
    //  - src/lib/create-router.tsx, src/showcase/routes.tsx: route tables made of
    //    module-level lazy() components plus the router factories.
    files: [
      'src/components/ui/**/*.tsx',
      'src/components/theme-provider.tsx',
      'src/components/brand-provider.tsx',
      'src/styles/style-provider.tsx',
      'src/lib/create-router.tsx',
      'src/showcase/routes.tsx',
      'src/styles/aceternity/components/three-d-card.tsx',
    ],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    // FlipCard flips on a mouse click (or on hover) only. Making it keyboard
    // operable (role, tab stop, key handler) adds a tab stop to every consumer
    // of the animate-ui variation, i.e. a behaviour change that this lot must
    // not make. To lift in the lot that accepts accessibility behaviour changes.
    files: ['src/styles/animate-ui/components/flip-card.tsx'],
    rules: { 'jsx-a11y/click-events-have-key-events': 'off' },
  },
  {
    // Plain JS config files: no type information.
    files: ['**/*.{js,mjs}'],
    extends: [js.configs.recommended, tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },
])
