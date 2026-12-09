const preset = require('@clinic/config/jest');

/** @type {import('jest').Config} */
module.exports = {
  ...preset,
  rootDir: '.',
  roots: ['<rootDir>/src'],
  globalSetup: '<rootDir>/jest.global-setup.cjs',
  moduleNameMapper: {
    '^@clinic/shared$': '<rootDir>/../shared/src/index.ts',
    '^@clinic/shared/(.*)$': '<rootDir>/../shared/src/$1',
  },
  coverageThreshold: {
    global: { lines: 80, branches: 80, functions: 80, statements: 80 },
  },
};
