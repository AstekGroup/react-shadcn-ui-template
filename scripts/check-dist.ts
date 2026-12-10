/**
 * Contract guards on the built library (run after `pnpm build:lib`):
 *  - no file of dist/ mentions the showcase (it is app-only, never published);
 *  - every package.json#exports target exists in dist/, including every file
 *    matched by the ./ui/*, ./kits/* and ./hooks/* patterns.
 *
 * Usage: node scripts/check-dist.ts
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const dist = join(root, 'dist')
const problems: string[] = []

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]
  )
}

try {
  statSync(dist)
} catch {
  console.error(
    `check-dist: ${dist} does not exist, run "pnpm build:lib" first`
  )
  process.exit(1)
}

const distFiles = walk(dist)

// (b) nothing of the showcase leaks into the published files.
const FORBIDDEN = ['src/showcase', 'Showcase']
for (const file of distFiles) {
  const content = readFileSync(file, 'utf8')
  for (const needle of FORBIDDEN) {
    if (content.includes(needle)) {
      problems.push(`${relative(root, file)} contains "${needle}"`)
    }
  }
}

// (c) every export target exists.
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
  exports: Record<string, string | Record<string, string>>
}

const exists = (path: string) => {
  try {
    return statSync(join(root, path)).isFile()
  } catch {
    return false
  }
}

/** Names matched by the star of a target such as ./dist/kits/<star>/index.js */
function expandStar(target: string): string[] {
  const [prefix, suffix] = target.split('*')
  return distFiles
    .map((f) => './' + relative(root, f).split('\\').join('/'))
    .filter((f) => f.startsWith(prefix) && f.endsWith(suffix))
    .map((f) => f.slice(prefix.length, f.length - suffix.length))
    .filter((name) => !name.includes('/'))
}

// Names that must be reachable through each pattern (a sample, in addition to
// checking every matched file).
const SAMPLES: Record<string, string[]> = {
  './ui/*': ['button', 'dialog', 'tabs'],
  './kits/*': ['dashboard', 'saas', 'ecommerce', 'landing'],
  './hooks/*': ['use-mobile'],
}

for (const [subpath, value] of Object.entries(pkg.exports)) {
  const targets = typeof value === 'string' ? { default: value } : value
  if (!subpath.includes('*')) {
    for (const [condition, target] of Object.entries(targets)) {
      if (!exists(target)) {
        problems.push(
          `exports["${subpath}"].${condition} -> ${target} is missing`
        )
      }
    }
    continue
  }

  // Pattern: names come from the files matched by the "import" target.
  const names = expandStar(targets.import)
  if (names.length === 0) {
    problems.push(`exports["${subpath}"] matches no file in dist/`)
  }
  for (const sample of SAMPLES[subpath] ?? []) {
    if (!names.includes(sample)) {
      problems.push(`exports["${subpath}"] has no "${sample}" in dist/`)
    }
  }
  for (const name of names) {
    for (const [condition, target] of Object.entries(targets)) {
      const file = target.replace('*', name)
      if (!exists(file)) {
        problems.push(
          `exports["${subpath.replace('*', name)}"].${condition} -> ${file} is missing`
        )
      }
    }
  }
}

if (problems.length > 0) {
  console.error('check-dist: FAILED')
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}
console.log(
  `check-dist: ok (${distFiles.length} files in dist, ${Object.keys(pkg.exports).length} export entries)`
)
