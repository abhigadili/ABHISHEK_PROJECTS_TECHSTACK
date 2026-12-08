/* eslint-disable */
export default {
  displayName: 'feedx',
  preset: '../../jest.preset.js',
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.[tj]sx?$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  coverageDirectory: '../../coverage/apps/feedx',
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
};
