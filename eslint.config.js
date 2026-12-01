// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // `functions` is a standalone Node 22 package with its own tsconfig; it is
    // built and deployed with its own scripts, so the app linter ignores it.
    ignores: ['dist/*', 'functions/**'],
  },
]);
