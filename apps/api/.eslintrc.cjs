module.exports = {
  root: true,
  extends: [require.resolve('@clinic/config/eslint/node')],
  parserOptions: {
    project: './tsconfig.json',
    tsconfigRootDir: __dirname,
  },
};
