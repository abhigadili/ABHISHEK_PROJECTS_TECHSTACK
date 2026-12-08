import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { HttpClientConfig, HttpClientFactory } from '../types/http.types';
import { defaultBaseURLResolver } from '../utils/url.utils';

/**
 * Create a configured axios instance with interceptors
 *
 * @param config - Configuration options for the HTTP client
 * @returns HttpClientFactory with configured axios instance
 *
 * @example
 * ```ts
 * const { instance } = createHttpClient({
 *   baseURL: 'https://api.example.com',
 *   getToken: () => sessionStorage.getItem('token'),
 *   loaderState: { setLoading: (loading) => console.log(loading) },
 * });
 *
 * // Use the instance
 * const response = await instance.get('/users');
 * ```
 */
export const createHttpClient = (config: HttpClientConfig = {}): HttpClientFactory => {
  const {
    baseURL,
    baseURLResolver = defaultBaseURLResolver,
    defaultHeaders = {},
    getToken,
    loaderState,
    enableLogging = false,
    unauthorizedErrorCodes = [1005, 1008, 1009, 1010],
    unauthorizedMessages = ['UNAUTHORIZED'],
    onError,
    onSuccess,
    axiosConfig = {},
  } = config;

  // Pending requests counter for loader management
  let pendingRequests = 0;

  // Determine base URL
  const resolvedBaseURL = baseURL || baseURLResolver();

  // Create axios instance
  const instance = axios.create({
    baseURL: resolvedBaseURL,
    headers: {
      ...defaultHeaders,
    },
    ...axiosConfig,
  });

  /**
   * Request interceptor
   * - Increments pending requests counter
   * - Shows loader if loaderState provided
   * - Adds authentication token to headers
   * - Adds locale and timezone offset parameters
   */
  instance.interceptors.request.use(
    (requestConfig: InternalAxiosRequestConfig) => {
      pendingRequests++;

      if (enableLogging) {
        console.log(`[HTTP] Request: ${requestConfig.method?.toUpperCase()} ${requestConfig.url}`);
      }

      // Show loader when we have pending requests
      if (loaderState && pendingRequests > 0) {
        loaderState.setLoading(true);
      }

      // Add authentication token if available
      const token = getToken?.();
      if (token) {
        requestConfig.headers.Authorization = `Bearer ${token}`;
      }

      // Add default query parameters
      requestConfig.params = {
        ...requestConfig.params,
        locale: 'en',
        offset: String(-new Date().getTimezoneOffset()),
      };

      return requestConfig;
    },
    (error: AxiosError) => {
      pendingRequests--;

      // Hide loader when no pending requests
      if (loaderState && pendingRequests === 0) {
        loaderState.setLoading(false);
      }

      if (enableLogging) {
        console.error('[HTTP] Request Error:', error);
      }

      return Promise.reject(error);
    }
  );

  /**
   * Response interceptor
   * - Decrements pending requests counter
   * - Hides loader when all requests complete
   * - Records last API access time
   * - Handles unauthorized errors
   */
  instance.interceptors.response.use(
    (response: AxiosResponse) => {
      pendingRequests--;

      if (enableLogging) {
        console.log(`[HTTP] Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, response.status);
      }

      // Hide loader when no pending requests
      if (loaderState && pendingRequests === 0) {
        const lastAPIAccess = new Date().toISOString();
        sessionStorage.setItem('lastAPIAccess', lastAPIAccess);

        loaderState.setLoading(false);
      }

      // Custom success handler
      if (onSuccess) {
        onSuccess(response);
      }

      return response;
    },
    (error: AxiosError) => {
      pendingRequests--;

      if (enableLogging) {
        console.error('[HTTP] Response Error:', error);
      }

      // Hide loader when no pending requests
      if (loaderState && pendingRequests === 0) {
        const lastAPIAccess = new Date().toISOString();
        sessionStorage.setItem('lastAPIAccess', lastAPIAccess);

        loaderState.setLoading(false);
      }

      // Handle unauthorized errors
      const errorResponse = error.response?.data as Record<string, any>;
      if (errorResponse) {
        const isUnauthorizedCode = unauthorizedErrorCodes.includes(errorResponse['code']);
        const isUnauthorizedMessage = unauthorizedMessages.some(
          (msg) => errorResponse?.['message']?.toUpperCase() === msg
        );

        if (isUnauthorizedCode || isUnauthorizedMessage) {
          if (loaderState?.setLogout) {
            loaderState.setLogout(true);
          }
          console.error('[HTTP] Unauthorized:', errorResponse['message']);
        }
      }

      // Custom error handler
      if (onError) {
        onError(error);
      }

      return Promise.reject(error);
    }
  );

  return {
    instance,
    getPendingRequests: () => pendingRequests,
  };
};
