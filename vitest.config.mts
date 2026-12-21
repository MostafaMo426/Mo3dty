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
  },
});
