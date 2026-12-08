const withModuleFederation = require('@nx/react/module-federation');
const moduleFederationConfig = require('./module-federation.config');
const webpack = require('webpack');
const path = require('path');

module.exports = withModuleFederation({
  ...moduleFederationConfig,
  resolve: {
    ...moduleFederationConfig.resolve,
    alias: {
      ...(moduleFederationConfig.resolve?.alias || {}),
      '@': path.resolve(__dirname, './src'),
      '@/components': path.resolve(__dirname, './src/components'),
      '@/pages': path.resolve(__dirname, './src/pages'),
      '@/services': path.resolve(__dirname, './src/services'),
      '@/utils': path.resolve(__dirname, './src/utils'),
      '@/types': path.resolve(__dirname, './src/types'),
      '@/hooks': path.resolve(__dirname, './src/hooks'),
      '@/contexts': path.resolve(__dirname, './src/contexts'),
      '@rcx-mstudio/shared-auth': path.resolve(__dirname, '../../libs/shared-auth/src/index.ts'),
      '@rcx-mstudio/shared-http': path.resolve(__dirname, '../../libs/shared-http/src/index.ts'),
      '@rcx-mstudio/shared-store': path.resolve(__dirname, '../../libs/shared-store/src/index.ts'),
      '@rcx-mstudio/shared-permissions': path.resolve(__dirname, '../../libs/shared-permissions/src/index.ts'),
      '@rcx-mstudio/shared-utils': path.resolve(__dirname, '../../libs/shared-utils/src/index.ts'),
      '@rcx-mstudio/shared-services': path.resolve(__dirname, '../../libs/shared-services/src/index.ts'),
      '@rcx-mstudio/shared-components': path.resolve(__dirname, '../../libs/shared-components/src/index.ts'),
    },
  },
  plugins: [
    ...moduleFederationConfig.plugins || [],
  ],
});

