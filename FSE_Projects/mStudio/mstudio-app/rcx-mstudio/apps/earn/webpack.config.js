const { composePlugins, withNx } = require('@nx/webpack');
const { withReact } = require('@nx/react');
const { withModuleFederation } = require('@nx/react/module-federation');
const path = require('path');

const baseConfig = require('./module-federation.config');

const config = {
  ...baseConfig,
};

// Nx plugins for webpack to build config object from Nx options and context.
module.exports = composePlugins(
  withNx(),
  withReact(),
  withModuleFederation(config),
  (config) => {
    // Add resolve aliases for shared libraries
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      '@rcx-mstudio/shared-auth': path.resolve(__dirname, '../../libs/shared-auth/src/index.ts'),
      '@rcx-mstudio/shared-http': path.resolve(__dirname, '../../libs/shared-http/src/index.ts'),
      '@rcx-mstudio/shared-store': path.resolve(__dirname, '../../libs/shared-store/src/index.ts'),
      '@rcx-mstudio/shared-permissions': path.resolve(__dirname, '../../libs/shared-permissions/src/index.ts'),
      '@rcx-mstudio/shared-utils': path.resolve(__dirname, '../../libs/shared-utils/src/index.ts'),
      '@rcx-mstudio/shared-services': path.resolve(__dirname, '../../libs/shared-services/src/index.ts'),
    };
    return config;
  }
);
