/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/jest.setup.ts'],
  // supabase/ holds Deno code (Edge Functions) with its own test runner.
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/supabase/'],
  // Coverage is measured for the business rules only (docs/quality-bar.md).
  collectCoverageFrom: [
    'src/domain/**/*.{ts,tsx}',
    '!src/domain/**/*.test.{ts,tsx}',
    '!src/domain/**/test-utils/**',
  ],
  coverageThreshold: {
    './src/domain/': { branches: 95, lines: 95 },
  },
};
