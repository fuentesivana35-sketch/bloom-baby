import { resolve } from 'node:path';
import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  build: { rollupOptions: { input: { sitio: resolve(import.meta.dirname, 'index.html'), prueba: resolve(import.meta.dirname, 'prueba-flores.html') } } },
});
