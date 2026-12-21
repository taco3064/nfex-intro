import eslint from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  // .agents/ and .claude/ hold third-party skills with their own sample code.
  { ignores: ['out/', '.agents/', '.claude/'] },
  eslint.configs.recommended,
  tseslint.configs.recommended,
  stylistic.configs.customize({ indent: 2, quotes: 'single', semi: true, jsx: true }),
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: { globals: Object.fromEntries(
      ['Buffer', 'console', 'fetch', 'process', 'TextEncoder', 'URL'].map(name => [name, 'readonly']),
    ) },
  },
);
