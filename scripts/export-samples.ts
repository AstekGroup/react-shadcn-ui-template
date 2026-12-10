/**
 * Names that must be reachable through each pattern of package.json#exports.
 * Shared by check-dist.ts (existence in dist/) and check-pkg.ts (attw, which
 * does not expand patterns and only analyses the entry points it is given).
 */
export const SAMPLES: Record<string, string[]> = {
  './ui/*': ['button', 'dialog', 'tabs'],
  './kits/*': ['dashboard', 'saas', 'ecommerce', 'landing'],
  './hooks/*': ['use-mobile'],
}

/** The samples as concrete entry points: ./ui/button, ./kits/dashboard, ... */
export const SAMPLE_ENTRYPOINTS = Object.entries(SAMPLES).flatMap(
  ([pattern, names]) => names.map((name) => pattern.replace('*', name))
)
