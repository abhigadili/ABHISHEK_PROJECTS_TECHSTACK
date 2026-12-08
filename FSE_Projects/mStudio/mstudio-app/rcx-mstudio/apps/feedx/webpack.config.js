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
      '@rcx-mstudio/shared-auth': path.resolve(__dirname, '../../libs/shared-auth/src/index.ts'),
      '@rcx-mstudio/shared-http': path.resolve(__dirname, '../../libs/shared-http/src/index.ts'),
      '@rcx-mstudio/shared-store': path.resolve(__dirname, '../../libs/shared-store/src/index.ts'),
      '@rcx-mstudio/shared-permissions': path.resolve(__dirname, '../../libs/shared-permissions/src/index.ts'),
      '@rcx-mstudio/shared-utils': path.resolve(__dirname, '../../libs/shared-utils/src/index.ts'),
      '@rcx-mstudio/shared-services': path.resolve(__dirname, '../../libs/shared-services/src/index.ts'),
    },
  },
  plugins: [
    ...moduleFederationConfig.plugins || [],
  ],
});
