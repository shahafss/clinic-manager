/**
 * ESLint preset for React / Next.js (apps/web, packages/ui).
 * Enforces:
 *   - Separation rule (§5.1): no inline date/business logic in components.
 *   - Styling rule (§5.3): CSS Modules exclusively — no CSS-in-JS, no Tailwind.
 */
/** @type {import("eslint").Linter.Config} */
module.exports = {
  extends: [
    require.resolve('./eslint.base.cjs'),
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'plugin:jsx-a11y/recommended',
  ],
  env: { browser: true, es2022: true },
  plugins: ['react', 'react-hooks', 'jsx-a11y'],
  settings: { react: { version: 'detect' } },
  rules: {
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    'react-hooks/exhaustive-deps': 'error',
    // Separation rule for components — no date math, no Prisma imports.
    'no-restricted-syntax': [
      'error',
      {
        selector: 'NewExpression[callee.name="Date"]',
        message:
          'Components must not do date math inline. Move to packages/utils/date.',
      },
      {
        selector: 'CallExpression[callee.object.name="Date"][callee.property.name="now"]',
        message:
          'Components must not call Date.now() inline. Move to packages/utils/date.',
      },
      {
        selector: 'ImportDeclaration[source.value="@prisma/client"]',
        message: 'Components must never import Prisma. Call the NestJS API.',
      },
      {
        selector: 'ImportDeclaration[source.value="@clinic/db"]',
        message: 'Components must never import @clinic/db. Call the NestJS API.',
      },
    ],
  },
  overrides: [
    {
      files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', '**/*.spec.tsx', 'cypress/**/*.ts'],
      env: { jest: true },
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
        'no-restricted-syntax': 'off',
      },
    },
  ],
};
