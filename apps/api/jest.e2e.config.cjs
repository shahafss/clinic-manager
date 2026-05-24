const base = require('./jest.config.cjs');

/** @type {import('jest').Config} */
module.exports = {
  ...base,
  roots: ['<rootDir>/test'],
  testRegex: '.*\\.(e2e-spec|test)\\.ts$',
  testTimeout: 60_000,
};
