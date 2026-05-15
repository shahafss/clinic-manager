/**
 * Next.js's preset already loads react, react-hooks, jsx-a11y; we only add
 * our own architectural enforcement here (Separation Rule §5.1 +
 * Styling Rule §5.3).
 */
module.exports = {
  root: true,
  extends: ['next/core-web-vitals', 'prettier'],
  settings: {
    next: { rootDir: __dirname },
  },
  rules: {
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
          { name: 'tailwindcss', message: 'Tailwind not used. Use CSS Modules.' },
          { name: '@prisma/client', message: 'Web must never import Prisma. Call the NestJS API.' },
          { name: '@clinic/db', message: 'Web must never import @clinic/db. Call the NestJS API.' },
        ],
        patterns: [
          { group: ['@emotion/*'], message: 'CSS-in-JS forbidden. Use CSS Modules.' },
        ],
      },
    ],
    'no-restricted-syntax': [
      'error',
      {
        selector: 'NewExpression[callee.name="Date"]',
        message: 'Move date math to packages/utils/date (Separation Rule §5.1).',
      },
      {
        selector:
          'CallExpression[callee.object.name="Date"][callee.property.name="now"]',
        message: 'Move Date.now() to packages/utils/date (Separation Rule §5.1).',
      },
    ],
  },
  overrides: [
    {
      files: ['cypress/**/*.ts'],
      rules: {
        'no-restricted-syntax': 'off',
      },
    },
  ],
};
