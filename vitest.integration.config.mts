// Vitest configuration for integration tests: the *.integration.test.ts
// files that run against a real Postgres (a throwaway container started
// by scripts/test-integration.mjs, or MO3DTY_TEST_DATABASE_URL for
// machines without Docker). Separate from the unit config so `npm test`
// never needs a database.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    include: ['src/**/*.integration.test.ts'],
    environment: 'node',
    setupFiles: ['src/test-setup.ts'],
    env: { TZ: 'UTC' },
    // Integration tests share one database — run files serially so
    // fixtures from one file cannot race another's.
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
