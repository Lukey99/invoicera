const nextJest = require('next/jest');

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files
  dir: './',
});

// Add any custom config to be passed to Jest
const customJestConfig = {
  setupFilesAfterEnv: [
    '<rootDir>/jest.setup.js',
    // Setup spécial pour les tests de performance
    '<rootDir>/__tests__/performance/setup-performance.js',
  ],
  testEnvironment: 'jsdom',
  testTimeout: 10000, // 10 secondes timeout global
  testPathIgnorePatterns: [
    '<rootDir>/.next/',
    '<rootDir>/node_modules/',
    '<rootDir>/tests/',
    '<rootDir>/__tests__/performance/setup-performance.js',
    '<rootDir>/__tests__/performance/performance.config.js',
    '<rootDir>/__tests__/performance/performance-test-runner.js',
    '<rootDir>/__tests__/utils/performance-test-utils.ts',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  collectCoverageFrom: [
    'app/(app)/**/*.{js,jsx,ts,tsx}',
    'lib/utils.ts',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/__tests__/**',
    '!**/components/ui/**',
    '!**/components/tutorial/**',
    '!**/lib/supabase/**',
    '!**/app/layout.tsx',
    '!**/app/page.tsx',
    '!**/app/providers.tsx',
    '!**/app/(app)/layout.tsx',
  ],
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 100,
      lines: 80,
      statements: 80,
    },
  },
};

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
module.exports = createJestConfig(customJestConfig);
