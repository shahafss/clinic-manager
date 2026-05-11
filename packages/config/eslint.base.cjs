/**
 * Shared ESLint base — applied to every package.
 * Stack-specific layers extend this: eslint.node.cjs, eslint.react.cjs.
 */
/** @type {import("eslint").Linter.Config} */
module.exports = {
  root: false,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint', 'import', 'boundaries'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:import/recommended',
    'plugin:import/typescript',
    'prettier',
  ],
  settings: {
    'import/resolver': {
      typescript: { alwaysTryTypes: true },
      node: true,
    },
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
    'import/no-cycle': ['error', { maxDepth: 4 }],
    'import/order': [
      'warn',
      {
        groups: [
          'builtin',
          'external',
          'internal',
          'parent',
          'sibling',
          'index',
          'type',
        ],
        'newlines-between': 'always',
        alphabetize: { order: 'asc', caseInsensitive: true },
      },
    ],

    // ─── Architectural boundaries (Separation Rule, §5.1) ───
    // packages/utils MUST stay pure: no I/O, no app imports.
    'boundaries/element-types': [
      'error',
      {
        default: 'allow',
        rules: [
          {
            from: 'utils',
            disallow: ['api', 'web', 'db', 'ui'],
            message:
              'packages/utils must remain pure — no imports from apps or db/ui.',
          },
          {
            from: 'shared',
            disallow: ['api', 'web', 'db', 'ui'],
            message:
              'packages/shared is contract-only; cannot import runtime code.',
          },
          {
            from: 'web',
            disallow: ['db'],
            message:
              'Next.js must NEVER import Prisma directly — go through the NestJS API.',
          },
        ],
      },
    ],

    // ─── Forbid CSS-in-JS (CSS Modules only, §5.3) ───
    'no-restricted-imports': [
      'error',
      {
        paths: [
          { name: '@emotion/react', message: 'CSS-in-JS forbidden. Use CSS Modules.' },
          { name: '@emotion/styled', message: 'CSS-in-JS forbidden. Use CSS Modules.' },
          { name: '@emotion/css', message: 'CSS-in-JS forbidden. Use CSS Modules.' },
          { name: '@emotion/server', message: 'CSS-in-JS forbidden. Use CSS Modules.' },
          { name: 'styled-components', message: 'CSS-in-JS forbidden. Use CSS Modules.' },
          { name: '@stitches/react', message: 'CSS-in-JS forbidden. Use CSS Modules.' },
          { name: 'tailwindcss', message: 'Tailwind not used in this project. Use CSS Modules.' },
        ],
        patterns: [
          { group: ['@emotion/*'], message: 'CSS-in-JS forbidden. Use CSS Modules.' },
        ],
      },
    ],
  },
  ignorePatterns: [
    'dist',
    'build',
    '.next',
    '.turbo',
    'coverage',
    'node_modules',
    '**/generated/**',
    '**/migrations/**',
  ],
};
