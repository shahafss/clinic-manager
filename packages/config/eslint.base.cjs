/**
 * Shared ESLint base (flat config) — applied to every package.
 * Stack-specific layers extend this: eslint.node.cjs, eslint.react.cjs.
 */
const path = require('node:path');

const js = require('@eslint/js');
const prettier = require('eslint-config-prettier');
const { createTypeScriptImportResolver } = require('eslint-import-resolver-typescript');
const boundaries = require('eslint-plugin-boundaries');
const importX = require('eslint-plugin-import-x');
const tseslint = require('typescript-eslint');

const TS_FILES = ['**/*.ts', '**/*.tsx'];

/** @type {import("eslint").Linter.Config[]} */
module.exports = [
  {
    ignores: [
      '**/dist/**',
      '**/build/**',
      '**/.next/**',
      '**/.turbo/**',
      '**/coverage/**',
      '**/node_modules/**',
      '**/generated/**',
      '**/migrations/**',
      // Only TypeScript sources are linted (as with the former `--ext .ts,.tsx`).
      '**/*.js',
      '**/*.cjs',
      '**/*.mjs',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  importX.flatConfigs.recommended,
  importX.flatConfigs.typescript,
  prettier,
  {
    files: TS_FILES,
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
    },
    plugins: { boundaries },
    settings: {
      'import-x/resolver-next': [
        createTypeScriptImportResolver({ alwaysTryTypes: true }),
        importX.createNodeResolver(),
      ],
      // eslint-plugin-boundaries resolves imports through eslint-module-utils,
      // which reads the legacy `import/resolver` setting. The resolver is given
      // by absolute path because pnpm keeps it out of each package's node_modules.
      'import/resolver': {
        [require.resolve('eslint-import-resolver-typescript')]: { alwaysTryTypes: true },
        node: true,
      },
      // Element patterns are monorepo-relative, so match from the repo root
      // regardless of which package ESLint runs in.
      'boundaries/root-path': path.resolve(__dirname, '../..'),
      'boundaries/elements': [
        { type: 'utils', pattern: 'packages/utils/**' },
        { type: 'shared', pattern: 'packages/shared/**' },
        { type: 'db', pattern: 'packages/db/**' },
        { type: 'ui', pattern: 'packages/ui/**' },
        { type: 'api', pattern: 'apps/api/**' },
        { type: 'web', pattern: 'apps/web/**' },
      ],
    },
    rules: {
      // ─── Hygiene ───
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      'import-x/no-cycle': ['error', { maxDepth: 4 }],
      'import-x/order': [
        'warn',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'type'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],

      // ─── Architectural boundaries (Separation Rule, §5.1) ───
      // packages/utils MUST stay pure: no I/O, no app imports.
      'boundaries/dependencies': [
        'error',
        {
          default: 'allow',
          policies: [
            {
              from: { element: { types: 'utils' } },
              disallow: { to: { element: { types: { anyOf: ['api', 'web', 'db', 'ui'] } } } },
              message: 'packages/utils must remain pure — no imports from apps or db/ui.',
            },
            {
              from: { element: { types: 'shared' } },
              disallow: { to: { element: { types: { anyOf: ['api', 'web', 'db', 'ui'] } } } },
              message: 'packages/shared is contract-only; cannot import runtime code.',
            },
            {
              from: { element: { types: 'web' } },
              disallow: { to: { element: { types: 'db' } } },
              message: 'Next.js must NEVER import Prisma directly — go through the NestJS API.',
            },
          ],
        },
      ],

      // ─── Forbid CSS-in-JS (Tailwind mandated for new UI, §5.3) ───
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: '@emotion/react', message: 'CSS-in-JS forbidden. Use Tailwind CSS.' },
            { name: '@emotion/styled', message: 'CSS-in-JS forbidden. Use Tailwind CSS.' },
            { name: '@emotion/css', message: 'CSS-in-JS forbidden. Use Tailwind CSS.' },
            { name: '@emotion/server', message: 'CSS-in-JS forbidden. Use Tailwind CSS.' },
            { name: 'styled-components', message: 'CSS-in-JS forbidden. Use Tailwind CSS.' },
            { name: '@stitches/react', message: 'CSS-in-JS forbidden. Use Tailwind CSS.' },
          ],
          patterns: [{ group: ['@emotion/*'], message: 'CSS-in-JS forbidden. Use Tailwind CSS.' }],
        },
      ],
    },
  },
];
