module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],

  rootDir: 'src',

  testRegex: '.*\\.spec\\.ts$',

  transform: {
    '^.+\\.tsx?$': 'ts-jest',
  },

  collectCoverageFrom: [
    '**/*.ts',
    '!**/*.spec.ts',
    '!**/*.module.ts',
    '!main.ts',
  ],

  coverageDirectory: '../coverage',

  testEnvironment: 'node',

  clearMocks: true,
};