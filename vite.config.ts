import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const apiUpstream = process.env.FANFARR_API_UPSTREAM ?? 'http://localhost:8686';

// Mirrors the Caddy setup in production: the browser only talks to one origin.
const proxy = {
  '/api': { target: apiUpstream, changeOrigin: false },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': new URL('./src', import.meta.url).pathname },
  },
  server: { port: 8687, strictPort: true, proxy },
  preview: { port: 8687, strictPort: true, proxy },
  build: {
    target: 'es2023',
    sourcemap: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
  },
});
