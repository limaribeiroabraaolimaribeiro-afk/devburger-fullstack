import { defineConfig } from 'vitest/config';
import { WORKERS } from './tests/env.js';

export default defineConfig({
  test: {
    globalSetup: './tests/globalSetup.js',
    setupFiles: './tests/env.js',
    include: ['tests/**/*.test.js'],
    // Um banco por worker (ver tests/env.js).
    maxWorkers: WORKERS,
  },
});
