import { resolve } from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

// Every name exported by the package root entry, types included, with its
// kind. root-exports.test.ts only sees what exists at runtime: removing a type
// (`export type { KitManifest }`) leaves the type-check and `check:pkg`
// green, since nothing in the repository or the consumer imports it, yet it
// is a breaking change for consumers. The list comes from the compiler (the
// module symbol of src/index.ts), so it also follows `export *`.
const root = resolve(import.meta.dirname, '../..')

function rootExports(): string[] {
  const configPath = resolve(root, 'tsconfig.lib.json')
  const config = ts.readConfigFile(configPath, (f) => ts.sys.readFile(f))
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root)
  const entry = resolve(root, 'src/index.ts')
  const program = ts.createProgram([entry], parsed.options)
  const checker = program.getTypeChecker()
  const source = program.getSourceFile(entry)
  if (!source) throw new Error('src/index.ts is not part of the program')
  const moduleSymbol = checker.getSymbolAtLocation(source)
  if (!moduleSymbol) throw new Error('src/index.ts is not a module')

  return checker
    .getExportsOfModule(moduleSymbol)
    .map((symbol) => {
      const target =
        symbol.flags & ts.SymbolFlags.Alias
          ? checker.getAliasedSymbol(symbol)
          : symbol
      const kinds = [
        target.flags & ts.SymbolFlags.Value ? 'value' : '',
        target.flags & ts.SymbolFlags.Type ? 'type' : '',
      ].filter(Boolean)
      return `${symbol.name} (${kinds.join(' + ') || 'other'})`
    })
    .sort()
}

describe('root entry types', () => {
  it('keeps its list of exported names and kinds', async () => {
    const lines = rootExports()
    await expect(lines.join('\n') + '\n').toMatchFileSnapshot(
      './root-types.snap.txt'
    )
  })
})
