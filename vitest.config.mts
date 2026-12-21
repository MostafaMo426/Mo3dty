// Vitest configuration: runs the pure domain and lib tests with no database and no React.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'eslint-rules/**/*.test.mjs'],
    environment: 'node',
    setupFiles: ['src/test-setup.ts'],
    // Pin the test clock to UTC so locale-format's Africa/Cairo assertions
    // discriminate on machines already running in Cairo time. Set here
    // (not a TZ= prefix in package.json) because npm scripts run under
    // cmd.exe on Windows, where the prefix is not valid syntax.
    env: { TZ: 'UTC' },
  },
});
