// ESLint rules for the API: the recommended set, plus a ban on stray console calls.
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['coverage'] },
  js.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    rules: { 'no-console': 'error' },
  },
  {
    // The logger is the one place allowed to write to the console.
    files: ['src/utils/logger.js'],
    rules: { 'no-console': 'off' },
  },
];
