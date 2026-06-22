const preset = require('@repo/config/jest');

/** @type {import('jest').Config} */
module.exports = {
  ...preset,
  rootDir: '.',
  roots: ['<rootDir>/src'],
};
