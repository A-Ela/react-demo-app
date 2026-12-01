module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  moduleNameMapper: { '\\.(css)$': 'identity-obj-proxy' },
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/main.jsx', '!src/setupTests.js', '!src/test/**'],
};
