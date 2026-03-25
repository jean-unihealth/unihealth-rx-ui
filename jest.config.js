/** @type {import('jest').Config} */
module.exports = {
  // Use ts-jest so Jest understands TypeScript files without a separate
  // compile step. Tests run directly from .ts source.
  preset: 'ts-jest',

  // Node environment (not browser) — correct for an Express app
  testEnvironment: 'node',

  // Only look for tests inside the tests/ folder
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],

  // Tell ts-jest to use the test-specific tsconfig (which includes both
  // src/ and tests/ and removes the rootDir restriction)
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: 'tsconfig.test.json' }],
  },

  // Suppress noisy console.log from route handlers during test runs.
  // Set to false if you want to see server-side logs while debugging.
  silent: true,

  // Show each test name as it runs
  verbose: true,
};
