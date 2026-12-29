// Vitest configuration: the unit suite — domain rules, lib helpers,
// features with mocked seams, data functions with Prisma stubbed, plus
// the database-backed tests that `npm test` runs against the container
// DATABASE_URL that scripts/test-with-db.mjs provides. *.integration.
// test.ts files are excluded — they run under
// vitest.integration.config.mts.
import { fileURLToPath } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'eslint-rules/**/*.test.mjs'],
    exclude: [...configDefaults.exclude, 'src/**/*.integration.test.ts'],
    environment: 'node',
    setupFiles: ['src/test-setup.ts'],
    // Pin the test clock to UTC so locale-format's Africa/Cairo assertions
    // discriminate on machines already running in Cairo time. Set here
    // (not a TZ= prefix in package.json) because npm scripts run under
    // cmd.exe on Windows, where the prefix is not valid syntax.
    env: { TZ: 'UTC' },
  },
});
