import { describe, expect, it } from 'vitest'
import * as root from '../../src/index'

// The runtime exports of the package root entry. A removed or renamed export
// shows up as a diff of tests/contract/root-exports.snap.txt in code review
// (type-only exports are covered by the type-check and by `check:pkg`).
describe('root entry', () => {
  it('keeps its list of named exports', async () => {
    const names = Object.keys(root).sort().join('\n') + '\n'
    await expect(names).toMatchFileSnapshot('./root-exports.snap.txt')
  })
})
