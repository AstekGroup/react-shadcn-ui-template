/**
 * Refuses to publish when the tag of the GitHub release is not exactly
 * "v" + the version of package.json (a release tagged v3.0.2 must not publish
 * a package.json that still says 3.0.1, nor the other way round).
 *
 * The tag comes from the RELEASE_TAG environment variable (set from
 * github.event.release.tag_name in publish.yml, never interpolated in a shell
 * line).
 *
 * Usage: RELEASE_TAG=v3.0.1 node scripts/check-release-tag.ts
 */
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const { version } = JSON.parse(
  readFileSync(join(root, 'package.json'), 'utf8')
) as { version: string }

const tag = process.env.RELEASE_TAG
if (!tag) {
  console.error('RELEASE_TAG is not set.')
  process.exit(1)
}

const expected = `v${version}`
if (tag !== expected) {
  console.error(
    `The release tag is "${tag}" but package.json is at version ${version}: expected exactly "${expected}".`
  )
  process.exit(1)
}
console.log(`Release tag ${tag} matches package.json.`)
