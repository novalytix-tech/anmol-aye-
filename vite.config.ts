import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: false,
    host: true,
    watch: {
      // Design files, not site code: a large or half-copied file here crashed the dev server's watcher
      ignored: ['**/wireframes/**', '**/*.zip'],
    },
  },
});
