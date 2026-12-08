const config = require('./config');
const cls = require('@lm-org/cls');

const getHeaders = (req) => {
  let rId;
  if (cls.ns && cls.ns.active) {
    rId = cls.getRequestId()
  }
  const headers = {
    'accept': 'application/json',
    'Content-Type': 'application/json'
  };
  if (rId) {
    headers['X-Request-ID'] = cls.getRequestId();
  }
  if (req && req.headers && (req.headers.authorization || req.headers.Authorization)) {
    headers['Authorization'] = (req.headers.authorization || req.headers.Authorization);
  }
  if (config.SPECIAL_FLAGS.indexOf('useMiddlewareURL') !== -1) {
    headers['x-replay-from-bc'] = config.X_REPLAY_FROM_BC;
    if (config.OKTA_ENABLED) {
      headers['x-rcx-crud-okta'] = true;
    }
  }
  return headers;
}

const getErrorStatus = function(err) {
  return err.isAxiosError ? err.response && err.response.status : (err.status || 500);
}

module.exports = {
  getHeaders,
  getErrorStatus
}