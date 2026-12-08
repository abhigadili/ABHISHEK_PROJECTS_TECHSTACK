module.exports = {
  name: 'host',
  remotes: ['feedx', 'earn', 'mcp'],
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
    return false;
  },
};
