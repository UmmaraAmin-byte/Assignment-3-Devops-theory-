module.exports = [
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: { require: 'readonly', module: 'readonly', process: 'readonly', console: 'readonly', setTimeout: 'readonly' }
    },
    rules: { semi: ['error', 'always'], eqeqeq: 'error', 'no-unused-vars': 'warn' }
  }
];
