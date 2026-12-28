import { defineConfig } from '@playwright/test';

// Verifica um site já publicado: SITE_URL=https://usuario.github.io/repo/ npm run smoke
const url = process.env.SITE_URL;
if (!url) throw new Error('Defina SITE_URL com o endereço do site publicado.');

export default defineConfig({
  testDir: './smoke',
  timeout: 180_000,
  expect: { timeout: 90_000 },
  reporter: 'list',
  use: { baseURL: url.replace(/\/?$/, '/'), locale: 'pt-BR' },
});
