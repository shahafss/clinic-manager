/**
 * Shared Jest preset.
 * Packages and apps extend this and add their own `testEnvironment` / `roots`.
 */
/** @type {import("jest").Config} */
module.exports = {
  testEnvironment: 'node',
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  transform: {
    '^.+\\.(t|j)sx?$': [
      '@swc/jest',
      {
        jsc: {
          parser: { syntax: 'typescript', tsx: true, decorators: true },
          transform: { decoratorMetadata: true, legacyDecorator: true },
          target: 'es2022',
        },
      },
    ],
  },
  testRegex: '.*\\.(test|spec)\\.tsx?$',
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts', '!src/**/index.ts'],
  coverageReporters: ['text', 'text-summary', 'lcov'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/.next/'],
  resetMocks: true,
  restoreMocks: true,
  clearMocks: true,
};
