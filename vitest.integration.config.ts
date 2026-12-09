import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: '.',
  test: {
    include: ['src/**/*.integration.test.ts'],
    setupFiles: ['./tests/integration.setup.ts'],
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
