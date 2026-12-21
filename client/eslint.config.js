// ESLint rules for the React app: recommended JavaScript, React Hooks and Vite refresh rules.
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import { reactRefresh } from 'eslint-plugin-react-refresh';
import globals from 'globals';

export default [
  { ignores: ['dist', 'coverage'] },
  js.configs.recommended,
  reactHooks.configs.flat.recommended,
  reactRefresh.configs.vite(),
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'no-console': 'error',
      // ESLint 9 does not count <App /> as using App, so capitalised names are exempt.
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z]' }],
    },
  },
  {
    // A context file exports its provider together with the hook that reads it.
    files: ['src/context/**'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
];
