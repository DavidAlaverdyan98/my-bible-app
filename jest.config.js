/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  // Coverage is measured for the business rules only (docs/quality-bar.md).
  collectCoverageFrom: [
    'src/domain/**/*.ts',
    '!src/domain/**/*.test.ts',
    '!src/domain/**/test-utils/**',
  ],
  coverageThreshold: {
    './src/domain/': { branches: 95, lines: 95 },
  },
};
