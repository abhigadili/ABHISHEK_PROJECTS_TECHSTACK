import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import federation from '@originjs/vite-plugin-federation';

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'feedx',
      filename: 'remoteEntry.js',
      exposes: {
        './Module': './src/remote-entry.tsx',
      },
      shared: {
        react: { singleton: true, requiredVersion: '19.1.1' },
        'react-dom': { singleton: true, requiredVersion: '19.1.1' },
        'react-router-dom': { singleton: true, requiredVersion: '7.7.1' },
        '@mui/material': { singleton: true, requiredVersion: '7.2.0' },
        '@lm-org/rds': { singleton: true, requiredVersion: '1.0.99' },
      },
    }),
  ],
  root: path.resolve(__dirname, './src'),
 resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/components': path.resolve(__dirname, './src/components'),
      '@/pages': path.resolve(__dirname, './src/pages'),
      '@/services': path.resolve(__dirname, './src/services'),
      '@/utils': path.resolve(__dirname, './src/utils'),
      '@/types': path.resolve(__dirname, './src/types'),
      '@/hooks': path.resolve(__dirname, './src/hooks'),
      '@/contexts': path.resolve(__dirname, './src/contexts'),
    },
  },
  server: {
    port: 4206,
    cors: true,
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
    emptyOutDir: true,
    modulePreload: false,
    minify: false,
    cssCodeSplit: false,
  },
  optimizeDeps: {
    include: ['prop-types', 'hoist-non-react-statics', 'react-is',
      'react',
      'react-dom',
      '@mui/material',
      '@mui/icons-material',
      'react-router-dom',
      'apollo-client',
      'apollo-cache-inmemory',
      'apollo-link',
      'apollo-link-http',
      'axios',
      'lodash',
      'moment',
      'file-saver',
    ],
  },
});
