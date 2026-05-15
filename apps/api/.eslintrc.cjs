module.exports = {
  root: true,
  extends: [require.resolve('@clinic/config/eslint/node')],
  parserOptions: {
    project: './tsconfig.eslint.json',
    tsconfigRootDir: __dirname,
  },
};
