import { AxiosInstance, AxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';

/**
 * Loader state interface for managing loading indicators
 */
export interface LoaderState {
  setLoading: (loading: boolean) => void;
  setLogout?: (logout: boolean) => void;
}

/**
 * Configuration options for creating an HTTP client
 */
export interface HttpClientConfig {
  /** Base URL for API requests */
  baseURL?: string;

  /** Function to dynamically generate base URL */
  baseURLResolver?: () => string;

  /** Default headers to include in all requests */
  defaultHeaders?: Record<string, string>;

  /** Function to get authentication token */
  getToken?: () => string | null;

  /** Loader state manager for showing/hiding loading indicators */
  loaderState?: LoaderState;

  /** Enable request/response logging (default: false) */
  enableLogging?: boolean;

  /** Error codes that should trigger logout */
  unauthorizedErrorCodes?: number[];

  /** Error messages that should trigger logout */
  unauthorizedMessages?: string[];

  /** Custom error handler */
  onError?: (error: AxiosError) => void;

  /** Custom success handler */
  onSuccess?: (response: AxiosResponse) => void;

  /** Additional axios configuration */
  axiosConfig?: AxiosRequestConfig;
}

/**
 * HTTP client factory return type
 */
export interface HttpClientFactory {
  /** Configured axios instance */
  instance: AxiosInstance;

  /** Pending requests counter */
  getPendingRequests: () => number;
}
