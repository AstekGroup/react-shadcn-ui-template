/**
 * Packaging checks of the published library:
 *  1. build:lib, then the contract guards on dist/ (scripts/check-dist.ts);
 *  2. publint on the package;
 *  3. @arethetypeswrong/cli on the packed tarball;
 *  4. a real consumption test: `pnpm pack`, install the tarball in a
 *     throwaway project created outside the repository (system temp dir,
 *     removed at the end), type-check it with tsc (moduleResolution bundler)
 *     and build it with Vite.
 *
 * Usage: node scripts/check-pkg.ts
 */
import { execFileSync } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { SAMPLE_ENTRYPOINTS } from './export-samples.ts'

const root = resolve(import.meta.dirname, '..')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
  name: string
  version: string
  devDependencies: Record<string, string>
}

function run(command: string, args: string[], cwd = root) {
  console.log(`\n$ ${command} ${args.join(' ')}`)
  execFileSync(command, args, { cwd, stdio: 'inherit' })
}

/**
 * attw arguments. The package is ESM-only by design, hence the esm-only
 * profile (it ignores the node10 and node16-from-CJS resolutions, where an ESM
 * package is expected to fail). What is still excluded on top of that, and
 * must be lifted by the lot that fixes the exports and declaration files:
 *
 *  - rule internal-resolution-error (node16 from ESM, 32 declaration files of
 *    dist/): the .d.ts emitted by vite-plugin-dts contain relative imports
 *    without file extension (`from './providers'`), which node16/nodenext
 *    resolution rejects. Fixing them means changing the declaration build
 *    chain (nodenext sources or a post-processing step): lot 3 (exports
 *    corrigés). Bundler resolution, the one used by the consumers of this
 *    library, passes and is exercised by the consumption test below.
 *  - entry point ./styles.css: a stylesheet has no JavaScript nor types, attw
 *    reports it as unresolvable by nature. It is covered by publint (target
 *    exists) and by the consumption test (Vite builds the import).
 *
 * Everything else attw checks (masquerading, wrong CJS/ESM, missing types
 * under bundler, ...) stays enabled. A "default" condition was added to the
 * exports of package.json for the fallback-condition checks.
 */
const ATTW_ARGS = [
  '--profile',
  'esm-only',
  '--ignore-rules',
  'internal-resolution-error', // à lever au lot 3 (exports corrigés)
  '--exclude-entrypoints',
  './styles.css', // not a JavaScript module: see above
  // attw does not expand the ./ui/*, ./kits/* and ./hooks/* patterns (most of
  // the public surface): analyse a sample of concrete entry points instead.
  '--include-entrypoints',
  ...SAMPLE_ENTRYPOINTS,
]

const work = mkdtempSync(join(tmpdir(), 'pkg-check-'))
try {
  // 1. Build and contract guards.
  run('pnpm', ['build:lib'])
  run(process.execPath, ['scripts/check-dist.ts'])

  // 2. publint (warnings fail too).
  run('pnpm', ['exec', 'publint', '--strict'])

  // 3. Pack once; attw and the consumer both use this tarball.
  const packDir = join(work, 'pack')
  mkdirSync(packDir)
  run('pnpm', ['pack', '--pack-destination', packDir])
  const tarball = join(
    packDir,
    `${pkg.name.replace('@', '').replace('/', '-')}-${pkg.version}.tgz`
  )
  run('pnpm', ['exec', 'attw', tarball, ...ATTW_ARGS])

  // 4. Consumption test in a throwaway project.
  const app = join(work, 'app')
  cpSync(join(root, 'scripts/consumer'), app, { recursive: true })
  const dev = pkg.devDependencies
  const consumerPkg = {
    name: 'consumer',
    private: true,
    type: 'module',
    dependencies: {
      [pkg.name]: `file:${tarball}`,
      react: dev.react,
      'react-dom': dev['react-dom'],
      'react-router': dev['react-router'],
    },
    devDependencies: {
      '@tailwindcss/vite': dev['@tailwindcss/vite'],
      '@types/react': dev['@types/react'],
      '@types/react-dom': dev['@types/react-dom'],
      '@vitejs/plugin-react': dev['@vitejs/plugin-react'],
      tailwindcss: dev.tailwindcss,
      typescript: dev.typescript,
      vite: dev.vite,
    },
  }
  writeFileSync(join(app, 'package.json'), JSON.stringify(consumerPkg, null, 2))
  run(
    'pnpm',
    ['install', '--ignore-workspace', '--ignore-scripts', '--prefer-offline'],
    app
  )
  run('pnpm', ['exec', 'tsc', '--noEmit', '-p', 'tsconfig.json'], app)
  run('pnpm', ['exec', 'vite', 'build'], app)
  console.log('\ncheck-pkg: ok')
} finally {
  rmSync(work, { recursive: true, force: true })
}
