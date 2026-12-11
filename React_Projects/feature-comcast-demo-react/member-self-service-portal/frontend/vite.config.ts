import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  server: { port: 5273, host: true },
  // backend/app.js serves the built app from <repo-root>/build - Vite's
  // default output (frontend/dist) doesn't match that.
  build: { outDir: '../build', emptyOutDir: true },
});
