/**
 * Next.js's preset already loads react, react-hooks, jsx-a11y; we only add
 * our own architectural enforcement here (Separation Rule §5.1 +
 * Styling Rule §5.3).
 */
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import prettier from 'eslint-config-prettier';

// react-hooks v7's `recommended` set adds React Compiler rules. They were never
// part of this project's lint (v5 ran only rules-of-hooks + exhaustive-deps) and
// flag existing components; adopting them is a separate change.
const REACT_COMPILER_RULES_OFF = Object.fromEntries(
  [
    'static-components',
    'use-memo',
    'preserve-manual-memoization',
    'incompatible-library',
    'immutability',
    'globals',
    'refs',
    'set-state-in-effect',
    'error-boundaries',
    'purity',
    'set-state-in-render',
    'unsupported-syntax',
    'config',
    'gating',
  ].map((rule) => [`react-hooks/${rule}`, 'off']),
);

const config = [
  ...nextCoreWebVitals,
  prettier,
  {
    settings: {
      next: { rootDir: import.meta.dirname },
      // Explicit version: 'detect' calls context.getFilename(), which ESLint 10
      // removed, and crashes eslint-plugin-react 7.37.
      react: { version: '18.3' },
    },
    rules: {
      ...REACT_COMPILER_RULES_OFF,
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
            { name: '@prisma/client', message: 'Web must never import Prisma. Call the NestJS API.' },
            { name: '@clinic/db', message: 'Web must never import @clinic/db. Call the NestJS API.' },
          ],
          patterns: [{ group: ['@emotion/*'], message: 'CSS-in-JS forbidden. Use Tailwind CSS.' }],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'NewExpression[callee.name="Date"]',
          message: 'Move date math to packages/utils/date (Separation Rule §5.1).',
        },
        {
          selector: 'CallExpression[callee.object.name="Date"][callee.property.name="now"]',
          message: 'Move Date.now() to packages/utils/date (Separation Rule §5.1).',
        },
      ],
    },
  },
  {
    files: ['cypress/**/*.ts'],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },
];

export default config;
