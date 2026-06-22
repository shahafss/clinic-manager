const preset = require('@repo/config/jest');

/** @type {import('jest').Config} */
module.exports = {
  ...preset,
  rootDir: '.',
  roots: ['<rootDir>/src'],
  moduleNameMapper: {
    '^@repo/shared$': '<rootDir>/../shared/src/index.ts',
    '^@repo/shared/(.*)$': '<rootDir>/../shared/src/$1',
  },
  coverageThreshold: {
    global: { lines: 80, branches: 80, functions: 80, statements: 80 },
  },
};
