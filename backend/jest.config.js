module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],

  rootDir: 'src',

  testRegex: '.*\\.spec\\.ts$',

  transform: {
    '^.+\\.(t|j)sx?$': [
      'ts-jest',
      {
        tsconfig: {
          allowJs: true,
        },
      },
    ],
  },

  transformIgnorePatterns: [
    'node_modules/(?!(@nestjs/jwt)/)',
  ],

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
