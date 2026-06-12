const base = require('./jest.config.cjs');

/** @type {import('jest').Config} */
module.exports = {
  ...base,
  roots: ['<rootDir>/test'],
  testRegex: '.*\\.(e2e-spec|test)\\.ts$',
  testTimeout: 60_000,
  // Run before any module imports so ConfigModule.forRoot() sees valid test env
  // vars when it calls validateEnv() synchronously at class-definition time.
  setupFiles: ['<rootDir>/test/support/setup-env.ts'],
};
