import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: '.',
  test: {
    include: ['tests/integration/**/*.integration.test.ts'],
    setupFiles: ['./tests/integration/integration.setup.ts'],
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
