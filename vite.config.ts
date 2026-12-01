import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    cssCodeSplit: false,
  },
  server: {
    host: '127.0.0.1',
    port: 5179,
  },
  preview: {
    host: '127.0.0.1',
    port: 4179,
  },
});