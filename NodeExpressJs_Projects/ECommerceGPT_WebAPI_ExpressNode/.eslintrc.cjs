module.exports = { root: true, env: { node: true, es2023: true }, parserOptions: { ecmaVersion: 2023, sourceType: 'module' }, extends: ['eslint:recommended'],
  rules: { 'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }], 'no-console': 'off', eqeqeq: ['error', 'always', { null: 'ignore' }], 'no-var': 'error', 'prefer-const': 'warn', 'no-return-await': 'off', 'require-await': 'off' },
  overrides: [{ files: ['*.cjs'], parserOptions: { sourceType: 'script' }, env: { commonjs: true } }, { files: ['public/**/*.html'], env: { browser: true } }] };
