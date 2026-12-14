import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiProxy = {
  '/api': {
    target: 'http://127.0.0.1:4000',
    changeOrigin: false,
  },
  '/uploads': {
    target: 'http://127.0.0.1:4000',
    changeOrigin: false,
  },
};

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    proxy: apiProxy,
  },
  preview: {
    proxy: apiProxy,
  },
});
