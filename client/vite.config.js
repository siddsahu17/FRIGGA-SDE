// Vite configuration: the development server and production build for the React app.
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // The API's CORS setting allows only this port, so fail rather than pick another one.
    strictPort: true,
  },
});
