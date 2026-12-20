import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['dist/**'] },
  js.configs.recommended,
  { files: ['js/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['tests/*.js', 'scripts/*.js'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  { rules: { 'no-empty': 'error', 'no-console': 'error', 'no-unused-vars': 'error', 'max-lines': ['error', 800] } },
]
