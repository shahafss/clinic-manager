const node = require('@clinic/config/eslint/node');

module.exports = [...node, { ignores: ['**/*.d.ts'] }];
