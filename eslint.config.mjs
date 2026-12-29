import tseslint from 'typescript-eslint';

export default [
  {
    files: ['tests/**/*.spec.ts'],
    // These two need the raw tab: network mocking and browser features
    ignores: ['tests/ui/network.spec.ts', 'tests/ui/browser-features.spec.ts'],
    languageOptions: { parser: tseslint.parser },
    rules: {
      'no-restricted-syntax': ['error', {
        selector: ':function > ObjectPattern > Property[key.name=/^(page|context|browser)$/]',
        message: 'Do not use page, context or browser in specs. Add a method to the page object.',
      }],
      'no-restricted-imports': ['error', {
        paths: [{ name: '@playwright/test', message: 'Import test and expect from @fixtures instead.' }],
      }],
    },
  },
];
