const config = require('./../config');
const axios = require('axios');
const logger = require('log4js').getLogger();

const CrudSession = {
  session: null,
  isInitialized: false
};

// Track initialization promise to prevent concurrent attempts
let initPromise = null;

// Add axios response interceptor to handle 403 errors
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Check if error is 403 and we haven't already retried
    if (error.response?.status === 403 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        logger.info('Received 403 error, attempting to refresh token...');
        // Refresh the token
        await CrudSession.refreshToken();

        // Update the authorization header with new token
        originalRequest.headers['Authorization'] = `Bearer ${CrudSession.getToken()}`;

        logger.info('Token refreshed successfully, retrying original request...');
        // Retry the original request
        return axios(originalRequest);
      } catch (refreshError) {
        logger.error('Failed to refresh token after 403:', refreshError);
        logger.error('Token refresh failed. Restarting server...');
        setTimeout(() => process.exit(1), 1000); // Graceful shutdown delay
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

CrudSession.init = async () => {
  // If already initialized, return success
  if (CrudSession.isInitialized && CrudSession.session) {
    return Promise.resolve({ status: 'success' });
  }

  // If initialization is in progress, return the existing promise
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const userCredentials = {
      username: config.USER_NAME,
      password: config.USER_PASSWORD
    };

    try {
      logger.info('Initializing CRUD session...');
      const res = await axios({
        url: `${config.REST_URL}/api/v1/login`,
        method: 'post',
        data: userCredentials,
        timeout: 10000 // 10 second timeout
      });
      CrudSession.session = res.data;
      CrudSession.isInitialized = true;
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      logger.info('CRUD session initialized successfully');
      return Promise.resolve({ status: 'success' });
    } catch (err) {
      logger.error('Failed to initialize CRUD session:', err.message);
      CrudSession.session = null;
      CrudSession.isInitialized = false;
      return Promise.reject(err.message);
    }
  })();

  try {
    const result = await initPromise;
    return result;
  } finally {
    initPromise = null;
  }
}

CrudSession.refreshToken = async () => {
  if (!CrudSession.isInitialized) {
    logger.info('Session not initialized, calling init() instead of refresh');
    return CrudSession.init();
  }

  const userCredentials = {
    username: config.USER_NAME,
    password: config.USER_PASSWORD
  };

  try {
    logger.info('Attempting to refresh CRUD session token...');
    const res = await axios({
      url: `${config.REST_URL}/api/v1/login`,
      method: 'post',
      data: userCredentials,
      timeout: 5000 // 5 second timeout
    });

    // Update session data
    CrudSession.session = res.data;
    CrudSession.isInitialized = true;

    // Update axios default headers
    axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;

    logger.info('CRUD session token refreshed successfully');
    return Promise.resolve({ status: 'success' });
  } catch (err) {
    logger.error('Failed to refresh CRUD session token:', err.message);
    logger.error('Token refresh failed. Restarting server...');
    CrudSession.session = null;
    CrudSession.isInitialized = false;
    setTimeout(() => process.exit(1), 1000); // Graceful shutdown delay
    return Promise.reject(err.message);
  }
}

CrudSession.getToken = () => {
  return CrudSession.session ? CrudSession.session.token : null;
}

CrudSession.isReady = () => {
  return CrudSession.isInitialized && CrudSession.session && CrudSession.session.token;
}

module.exports = CrudSession;