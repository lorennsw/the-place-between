import { defineConfig } from 'vite';
// base relativa: funciona en GitHub Pages (/the-place-between/) y en local.
export default defineConfig({ base: './', build: { target: 'es2020', chunkSizeWarningLimit: 900 } });
