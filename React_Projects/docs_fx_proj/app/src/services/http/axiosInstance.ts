// axiosInstance.ts
import { globalLoaderState } from '@/components/Loader/LoaderContext';
import { getAppConfig, loadAppConfig } from '@/services/configService';
import axios from 'axios';

let pendingRequests = 0;

const initAxios = async () => {
  await loadAppConfig();
  const { config: configValue } = getAppConfig() || {};

  const axiosInstance = axios.create({
    baseURL: configValue?.REST_URL,
    headers: {
      'Authorization': `Bearer ${sessionStorage.getItem('token')}`
    },
  });

  axiosInstance.interceptors.request.use(
    (config: any) => {
      pendingRequests++;

      // Show loader when we have pending requests
      if (pendingRequests > 0) {
        globalLoaderState.setLoading(true);
      }

      const token = sessionStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      config.params = {
        ...config.params,
        locale: 'en',
        offset: String(-new Date().getTimezoneOffset()),
      };

      return config;
    },
    (error) => {
      pendingRequests--;

      // Hide loader when no pending requests
      if (pendingRequests === 0) {
        globalLoaderState.setLoading(false);
      }

      return Promise.reject(error);
    }
  );

  axiosInstance.interceptors.response.use(
    (response) => {
      pendingRequests--;

      // Hide loader when no pending requests
      if (pendingRequests === 0) {
        const lastAPIAccess = new Date().toISOString();
        sessionStorage.setItem('lastAPIAccess', lastAPIAccess);

        globalLoaderState.setLoading(false);
      }

      return response;
    },
    (error) => {
      pendingRequests--;

      // Hide loader when no pending requests
      if (pendingRequests === 0) {
        const lastAPIAccess = new Date().toISOString();
        sessionStorage.setItem('lastAPIAccess', lastAPIAccess);

        globalLoaderState.setLoading(false);
      }

      const errorResponse = error.response?.data;
      if (errorResponse) {
        const errorCodes = [1005, 1008, 1009, 1010];
        if (errorCodes.includes(errorResponse.code)) {
          // Instead of calling useAlert() directly, create a function that dispatches an event
          // that your React component will listen to and display the alert
          // Here we'll use a more straightforward approach
          console.error(errorResponse.message);
          // Handle logout
        }
      }

      return Promise.reject(error);
    }
  );

  return axiosInstance;
};

// Create and export the axios instance
const axiosInstancePromise = initAxios();
export default await axiosInstancePromise;