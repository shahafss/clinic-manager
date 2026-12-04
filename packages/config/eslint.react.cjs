/**
 * ESLint preset (flat config) for React packages (packages/ui).
 * apps/web uses eslint-config-next instead (see apps/web/eslint.config.mjs).
 * Enforces the Separation rule (§5.1): no inline date/business logic in components.
 */
const jsxA11y = require('eslint-plugin-jsx-a11y');
const react = require('eslint-plugin-react');
const reactHooks = require('eslint-plugin-react-hooks');
const globals = require('globals');

const base = require('./eslint.base.cjs');

/** @type {import("eslint").Linter.Config[]} */
module.exports = [
  ...base,
  {
    files: ['**/*.ts', '**/*.tsx'],
    ...react.configs.flat.recommended,
    languageOptions: {
      ...react.configs.flat.recommended.languageOptions,
      globals: { ...globals.browser, ...globals.es2022 },
    },
    // Explicit version: 'detect' calls context.getFilename(), which ESLint 10
    // removed, and crashes eslint-plugin-react 7.37.
    settings: { react: { version: '18.3' } },
  },
  {
    // Only the classic hooks rules: react-hooks v7's `recommended` set also adds
    // React Compiler rules, which this project has not adopted.
    files: ['**/*.ts', '**/*.tsx'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    ...jsxA11y.flatConfigs.recommended,
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      'react-hooks/exhaustive-deps': 'error',
      // Separation rule for components — no date math, no Prisma imports.
      'no-restricted-syntax': [
        'error',
        {
          selector: 'NewExpression[callee.name="Date"]',
          message: 'Components must not do date math inline. Move to packages/utils/date.',
        },
        {
          selector: 'CallExpression[callee.object.name="Date"][callee.property.name="now"]',
          message: 'Components must not call Date.now() inline. Move to packages/utils/date.',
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
  },
  {
    files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', '**/*.spec.tsx', 'cypress/**/*.ts'],
    languageOptions: {
      globals: globals.jest,
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'no-restricted-syntax': 'off',
    },
  },
];
