import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // All /api/* calls are forwarded to WAMP/XAMPP PHP backend
      '/api': {
        target: 'http://localhost',
        changeOrigin: true,
        rewrite: (path) => `/hostel/backend${path}`,
        secure: false,
      },
      // Serve uploaded photos
      '/uploads': {
        target: 'http://localhost',
        changeOrigin: true,
        rewrite: (path) => `/hostel/backend${path}`,
        secure: false,
      },
    },
  },
});
