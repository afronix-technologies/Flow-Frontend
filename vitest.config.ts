import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    // setupFiles: ['src/test-setup.ts'],
    include: ['src/**/*.spec.ts'],
    alias: {
      '@core': path.resolve(__dirname, './src/app/core'),
      '@shared': path.resolve(__dirname, './src/app/shared'),
      '@features': path.resolve(__dirname, './src/app/features'),
      '@env': path.resolve(__dirname, './src/environments'),
    },
  },
});
