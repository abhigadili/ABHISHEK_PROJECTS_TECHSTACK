// axiosInstance.ts
import { createHttpClient } from '@rcx-mstudio/shared-http';
import { getRestUrl } from '@rcx-mstudio/shared-utils';
import { globalLoaderState } from '../../components/Loader/loaderState';

/**
 * Initialize axios instance using the shared HTTP client factory
 * Configured with mcp-specific loader state and error handling
 */
const initAxios = () => {
  const { instance } = createHttpClient({
    baseURL: getRestUrl(),
    getToken: () => sessionStorage.getItem('token') || localStorage.getItem('token'),
    loaderState: globalLoaderState,
    unauthorizedErrorCodes: [1005, 1008, 1009, 1010],
    unauthorizedMessages: ['UNAUTHORIZED'],
    defaultHeaders: {
      'Content-Type': 'application/json',
      'x-app-name':'mcp'
    },
  });

  return instance;
};

// Create and export the axios instance
export default initAxios();
