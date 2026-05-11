/**
 * ESLint preset for Node.js packages (NestJS API + library packages).
 * Enforces the separation rule for controllers (§5.1).
 */
/** @type {import("eslint").Linter.Config} */
module.exports = {
  extends: [require.resolve('./eslint.base.cjs')],
  env: { node: true, es2022: true },
  rules: {
    'no-console': ['warn', { allow: ['warn', 'error'] }],
  },
  overrides: [
    {
      // Controllers must stay thin — no DB calls, no calculations, no string building.
      files: ['**/*.controller.ts'],
      rules: {
        'no-restricted-syntax': [
          'error',
          {
            selector: 'NewExpression[callee.name="Date"]',
            message:
              'Controllers must not do date math. Move to packages/utils/date.',
          },
          {
            selector: 'CallExpression[callee.object.name="Date"][callee.property.name="now"]',
            message:
              'Controllers must not call Date.now(). Move to packages/utils/date.',
          },
          {
            selector: 'ImportDeclaration[source.value="@prisma/client"]',
            message:
              'Controllers must not import Prisma. Inject and use a service instead.',
          },
          {
            selector: 'ImportDeclaration[source.value="@clinic/db"]',
            message:
              'Controllers must not import @clinic/db. Inject and use a service instead.',
          },
        ],
      },
    },
    {
      files: ['**/*.test.ts', '**/*.spec.ts', '**/*.e2e-spec.ts', 'test/**/*.ts'],
      env: { jest: true },
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
        'no-restricted-syntax': 'off',
      },
    },
  ],
};
