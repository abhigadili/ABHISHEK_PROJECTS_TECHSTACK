import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@lm-org/rds/lib/rds.css': path.resolve(__dirname, './src/index.css'),
      '@lm-org/rds': path.resolve(__dirname, './src/index.ts'),
    },
  },
  build: {
    outDir: 'dist',
  },
});