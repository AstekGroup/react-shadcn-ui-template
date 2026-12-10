// config-conventional as is (optional scope, lower-case type, subject not in
// sentence/start/pascal/upper case, 100-character header), plus the types the
// robots and the repository use. Renovate writes "chore(deps): update
// dependency Vite to v8.2.0": a scope and capitalised package names must pass.
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'test',
        'chore',
        'ci',
        'build',
        'perf',
        'revert',
      ],
    ],
    'header-max-length': [2, 'always', 100],
  },
}
