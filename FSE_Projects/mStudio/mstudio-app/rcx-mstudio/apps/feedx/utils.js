// For server-side, we need to maintain a global config object that's updated from the /config endpoint
let serverConfig = {};

// Function to get the latest config
const getConfig = () => {
  // Return the server-side cached config from the /config endpoint
  return global.dynamicConfig || serverConfig;
};

// Function to update the server-side config (called when the /config endpoint is hit)
const updateServerConfig = (newConfig) => {
  serverConfig = newConfig;
  global.dynamicConfig = newConfig;
  console.log('Server-side configuration updated');
  return serverConfig;
};
const cls = require('@lm-org/cls');

const getHeaders = req => {
  // Get the latest config each time
  const currentConfig = getConfig();
  
  let rId;
  if (cls.ns && cls.ns.active) {
    rId = cls.getRequestId();
  }
  const headers = {
    accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (rId) {
    headers['X-Request-ID'] = cls.getRequestId();
  }
  if (
    req &&
    req.headers &&
    (req.headers.authorization || req.headers.Authorization)
  ) {
    headers['Authorization'] =
      req.headers.authorization || req.headers.Authorization;
  }

  // Use currentConfig instead of the static import
  if (currentConfig.SPECIAL_FLAGS && currentConfig.SPECIAL_FLAGS.indexOf('useMiddlewareURL') !== -1) {
    headers['x-replay-from-bc'] = currentConfig.X_REPLAY_FROM_BC;
    if (currentConfig.OKTA_ENABLED) {
      headers['x-rcx-crud-okta'] = true;
    }
  }
  return headers;
};

const getErrorStatus = function (err) {
  return err.isAxiosError
    ? err.response && err.response.status
    : err.status || 500;
};

module.exports = {
  getHeaders,
  getErrorStatus,
  getConfig, // Export the getConfig function for use elsewhere
  updateServerConfig, // Export function to update server config
};

