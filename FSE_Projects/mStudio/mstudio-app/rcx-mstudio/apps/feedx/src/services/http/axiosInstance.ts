// axiosInstance.ts
import { globalLoaderState } from '../../components/Loader/LoaderContext';
import { createHttpClient } from '@rcx-mstudio/shared-http';

/**
 * Initialize axios instance using the shared HTTP client factory
 * Configured with feedx-specific loader state and error handling
 */
const initAxios = async () => {
  const { instance } = createHttpClient({
    getToken: () => sessionStorage.getItem('token') || localStorage.getItem('token'),
    loaderState: globalLoaderState,
    unauthorizedErrorCodes: [1005, 1008, 1009, 1010],
    unauthorizedMessages: ['UNAUTHORIZED'],
    defaultHeaders: {
      'x-app-name':'feedX'
    },
  });

  return instance;
};

// Create and export the axios instance
const axiosInstancePromise = initAxios();
export default await axiosInstancePromise;
