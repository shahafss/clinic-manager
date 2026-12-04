/**
 * ESLint preset (flat config) for Node.js packages (NestJS API + library packages).
 * Enforces the separation rule for controllers (§5.1).
 */
const globals = require('globals');

const base = require('./eslint.base.cjs');

/** @type {import("eslint").Linter.Config[]} */
module.exports = [
  ...base,
  {
    files: ['**/*.ts'],
    languageOptions: {
      globals: { ...globals.node, ...globals.es2022 },
    },
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  {
    // Controllers must stay thin — no DB calls, no calculations, no string building.
    files: ['**/*.controller.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'NewExpression[callee.name="Date"]',
          message: 'Controllers must not do date math. Move to packages/utils/date.',
        },
        {
          selector: 'CallExpression[callee.object.name="Date"][callee.property.name="now"]',
          message: 'Controllers must not call Date.now(). Move to packages/utils/date.',
        },
        {
          selector: 'ImportDeclaration[source.value="@prisma/client"]',
          message: 'Controllers must not import Prisma. Inject and use a service instead.',
        },
        {
          selector: 'ImportDeclaration[source.value="@clinic/db"]',
          message: 'Controllers must not import @clinic/db. Inject and use a service instead.',
        },
      ],
    },
  },
  {
    files: ['**/*.test.ts', '**/*.spec.ts', '**/*.e2e-spec.ts', 'test/**/*.ts'],
    languageOptions: {
      globals: globals.jest,
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'no-restricted-syntax': 'off',
    },
  },
];
