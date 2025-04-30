module.exports = {
  collectCoverage: true,
  collectCoverageFrom: [
    // Include all source files
    'src/**/*.{js,jsx,ts,tsx}',

    // Exclude type definitions and non-source files
    '!src/**/*.d.ts',
    '!**/node_modules/**',
    '!**/.next/**',
    '!**/coverage/**',
    '!jest.config.js',
    '!**/cypress/**',
    '!**/public/**',
    '!**/__mocks__/**',
    '!**/test-results/**',
    '!**/*.config.{js,ts}',
    '!**/types/**',

    // Exclude test files themselves
    '!**/__tests__/**',
    '!**/*.test.{js,jsx,ts,tsx}',
    '!**/*.spec.{js,jsx,ts,tsx}',

    // Exclude mocks
    '!**/mocks/**',
  ],
  moduleNameMapper: {
    // Handle module aliases
    '^@/(.*)$': '<rootDir>/src/$1',

    // Handle CSS imports
    '\\.(css|less|sass|scss)$': 'identity-obj-proxy',

    // Handle image imports
    '\\.(jpg|jpeg|png|gif|webp|svg)$': '<rootDir>/__mocks__/fileMock.js',
  },
  testPathIgnorePatterns: [
    '<rootDir>/node_modules/',
    '<rootDir>/.next/'
  ],
  testEnvironment: 'jsdom',
  transform: {
    // For React 19, we need to use swc instead of babel-jest
    '^.+\\.(js|jsx|ts|tsx)$': [
      'babel-jest',
      {
        presets: [
          ['next/babel', { 'preset-react': { runtime: 'automatic' } }]
        ],
        plugins: [
          ['@babel/plugin-transform-react-jsx', { runtime: 'automatic' }]
        ]
      }
    ]
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(next|next/.*|@swc|@babel|@radix-ui|uuid)/)',
    '^.+\\.module\\.(css|sass|scss)$',
  ],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironmentOptions: {
    customExportConditions: [''],
  },
  // Temporarily disabled for React 19 compatibility
  coverageReporters: ['json', 'lcov', 'text', 'clover', 'html'],
}