const preset = require('@clinic/config/jest');

/** @type {import('jest').Config} */
module.exports = {
  ...preset,
  rootDir: '.',
  roots: ['<rootDir>/src'],
  moduleNameMapper: {
    '^@clinic/db$': '<rootDir>/../../packages/db/src',
    '^@clinic/shared$': '<rootDir>/../../packages/shared/src',
    '^@clinic/utils$': '<rootDir>/../../packages/utils/src',
    '^@clinic/utils/(.*)$': '<rootDir>/../../packages/utils/src/$1',
  },
};
