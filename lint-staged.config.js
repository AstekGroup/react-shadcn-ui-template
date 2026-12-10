export default {
  '*.{ts,tsx,js,mjs}': ['eslint --fix --max-warnings 0', 'prettier --write'],
  '*.{css,md,json,yml}': ['prettier --write'],
}
