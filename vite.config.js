import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import portada from './herramientas/portada.mjs';
export default defineConfig({
  base: './',
  plugins: [portada()],
  build: { rollupOptions: { input: { sitio: resolve(import.meta.dirname, 'index.html'), prueba: resolve(import.meta.dirname, 'prueba-flores.html') } } },
});
