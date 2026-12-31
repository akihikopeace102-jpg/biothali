import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Relative base keeps the production bundle portable across Vercel, Netlify
// and GitHub Pages project sites (for example /biothali/).
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // The IFCT food library and React render tests are heavy for low-memory
    // phones and CI boxes; run files one at a time so timeouts stay stable.
    fileParallelism: false,
    testTimeout: 15000,
  },
});
