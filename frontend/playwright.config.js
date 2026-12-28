import { defineConfig } from '@playwright/test';

const url = 'http://localhost:5174';

// API, PostgreSQL e MongoDB são reais; só o Stripe é simulado (ver e2e/support.js).
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  reporter: 'list',
  use: {
    baseURL: url,
    actionTimeout: 8_000,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
  },
  webServer: [
    {
      command: 'node tests/e2eServer.js',
      cwd: '../backend',
      url: 'http://localhost:3101/categories',
      stdout: 'ignore',
    },
    {
      // Testa o build de produção, que é o que de fato vai ao ar.
      command:
        'npx vite build --outDir node_modules/.e2e && npx vite preview --outDir node_modules/.e2e --port 5174',
      url,
      env: {
        VITE_API_URL: 'http://localhost:3101',
        VITE_STRIPE_PUBLISHABLE_KEY: 'pk_test_ficticia',
      },
    },
  ],
});
