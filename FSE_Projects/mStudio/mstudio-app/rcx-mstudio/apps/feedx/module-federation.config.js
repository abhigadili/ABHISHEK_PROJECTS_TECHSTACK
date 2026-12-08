module.exports = {
  name: 'feedx',
  exposes: {
    './Module': './src/remote-entry.tsx',
  },
  shared: (libraryName, sharedConfig) => {
    if (libraryName === 'react') {
      return {
        singleton: true,
        requiredVersion: '19.1.1',
      };
    }
    if (libraryName === 'react-dom') {
      return {
        singleton: true,
        requiredVersion: '19.1.1',
      };
    }
    if (libraryName === '@mui/material') {
      return {
        singleton: true,
        requiredVersion: '7.2.0',
      };
    }
    if (libraryName === 'react-router-dom') {
      return {
        singleton: true,
        requiredVersion: '7.7.1',
      };
    }
    if (libraryName === '@lm-org/rds') {
      return {
        singleton: true,
        requiredVersion: '1.0.125',
      };
    }
    return false;
  },
};
