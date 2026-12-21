// Test configuration. The variables here replace .env, so tests never touch a real database.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      NODE_ENV: 'test',
      MONGODB_URI: 'mongodb://localhost:27017/replaced-by-tests-setup',
      CLIENT_URL: 'http://localhost:5173',
      JWT_SECRET: 'test-only-secret-that-is-long-enough',
      JWT_EXPIRES_IN: '1h',
    },
    setupFiles: ['./tests/setup.js'],
    // The first run downloads a MongoDB program (about 900 MB on Windows). If the time runs
    // out, the download starts again from zero, so allow 15 minutes for slow connections.
    hookTimeout: 900000,
    coverage: { include: ['src/**'], exclude: ['src/server.js'] },
  },
});
