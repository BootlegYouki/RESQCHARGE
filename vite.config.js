import { defineConfig } from 'vite';

export default defineConfig({
  build: { chunkSizeWarningLimit: 900, target: 'es2022' }
});
