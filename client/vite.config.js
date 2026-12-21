// Vite configuration: development server, production build and tests.
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // The API's CORS setting allows only this port, so fail rather than pick another one.
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.js'],
    coverage: { include: ['src/**'], exclude: ['src/main.jsx'] },
  },
});
