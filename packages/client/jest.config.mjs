import dotenv from 'dotenv'
dotenv.config({ path: "../../.env" })

export default {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
  errorOnDeprecated: true,
  globals: { __BASE_PATH__: '/' },
  moduleNameMapper: {
    '\\.(css|scss)$': 'identity-obj-proxy',
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  setupFiles: ['jest-canvas-mock'],
}
