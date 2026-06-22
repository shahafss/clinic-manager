const preset = require('@repo/config/jest');

/** @type {import('jest').Config} */
module.exports = {
  ...preset,
  rootDir: '.',
  roots: ['<rootDir>/src'],
  moduleNameMapper: {
    '^@repo/db$': '<rootDir>/../../packages/db/src',
    '^@repo/shared$': '<rootDir>/../../packages/shared/src',
    '^@repo/utils$': '<rootDir>/../../packages/utils/src',
    '^@repo/utils/(.*)$': '<rootDir>/../../packages/utils/src/$1',
  },
};
