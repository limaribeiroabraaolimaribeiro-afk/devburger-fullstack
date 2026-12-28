import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// No GitHub Pages o site fica em /nome-do-repositorio/ (ver o workflow de deploy).
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
  test: { environment: 'jsdom', include: ['tests/**/*.test.{js,jsx}'] },
});
