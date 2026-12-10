import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
  globalIgnores(['dist']),
  {
    // The showcase is app-only (not published): the library code must never
    // depend on it, otherwise it leaks into dist/.
    files: ['**/*.{ts,tsx}'],
    ignores: ['src/showcase/**', 'src/lib/router.tsx', 'src/main.tsx'],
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
      tseslint.configs.recommended,
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      // React Compiler lints introduced as errors in eslint-plugin-react-hooks 7.1
      // (recommended-latest). They flag legitimate patterns used by vendored code
      // (Shadcn UI primitives, React Bits showcase components), so we keep them as
      // visible warnings rather than blocking errors — same spirit as the rule above.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/purity': 'warn',
    },
  },
])
