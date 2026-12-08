import { AxiosInstance, AxiosRequestConfig } from 'axios';
import { QueryOptions } from '../types/service.types';

/**
 * Build query parameters from QueryOptions
 *
 * @param options - Query options
 * @returns Axios params object
 */
export const buildQueryParams = (options?: QueryOptions): Record<string, any> => {
  if (!options) {
    return {};
  }

  const params: Record<string, any> = {};

  // Handle query parameter
  if (options.query) {
    params['query'] =
      typeof options.query === 'string'
        ? options.query
        : JSON.stringify(options.query);
  }

  // Handle populate parameter
  if (options.populate) {
    params['populate'] =
      typeof options.populate === 'string'
        ? options.populate
        : JSON.stringify(options.populate);
  }

  // Handle select parameter
  if (options.select) {
    params['select'] = Array.isArray(options.select)
      ? options.select.join(' ')
      : options.select;
  }

  // Handle sort parameter
  if (options.sort) {
    params['sort'] =
      typeof options.sort === 'string'
        ? options.sort
        : JSON.stringify(options.sort);
  }

  // Handle pagination
  if (options.limit !== undefined) {
    params['limit'] = options.limit;
  }
  if (options.skip !== undefined) {
    params['skip'] = options.skip;
  }

  // Add any additional custom params
  Object.keys(options).forEach((key) => {
    if (
      !['query', 'populate', 'select', 'sort', 'limit', 'skip'].includes(key)
    ) {
      params[key] = options[key];
    }
  });

  return params;
};

/**
 * Build URL with path parameters
 *
 * @param basePath - Base API path
 * @param segments - Additional path segments
 * @returns Complete URL path
 */
export const buildPath = (basePath: string, ...segments: string[]): string => {
  const cleanBase = basePath.replace(/\/$/, '');
  const cleanSegments = segments
    .filter(Boolean)
    .map((s) => s.replace(/^\/|\/$/g, ''));
  return [cleanBase, ...cleanSegments].join('/');
};

/**
 * Extract response data from axios response
 *
 * @param response - Axios response
 * @returns Response data
 */
export const extractResponseData = <T = any>(response: any): T => {
  return response?.data ?? response;
};

/**
 * Create a GET request helper
 *
 * @param axiosInstance - Axios instance
 * @param url - Request URL
 * @param config - Request config
 * @returns Response data
 */
export const getRequest = async <T = any>(
  axiosInstance: AxiosInstance,
  url: string,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await axiosInstance.get(url, config);
  return extractResponseData<T>(response);
};

/**
 * Create a POST request helper
 *
 * @param axiosInstance - Axios instance
 * @param url - Request URL
 * @param data - Request body
 * @param config - Request config
 * @returns Response data
 */
export const postRequest = async <T = any>(
  axiosInstance: AxiosInstance,
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await axiosInstance.post(url, data, config);
  return extractResponseData<T>(response);
};

/**
 * Create a PUT request helper
 *
 * @param axiosInstance - Axios instance
 * @param url - Request URL
 * @param data - Request body
 * @param config - Request config
 * @returns Response data
 */
export const putRequest = async <T = any>(
  axiosInstance: AxiosInstance,
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await axiosInstance.put(url, data, config);
  return extractResponseData<T>(response);
};

/**
 * Create a PATCH request helper
 *
 * @param axiosInstance - Axios instance
 * @param url - Request URL
 * @param data - Request body
 * @param config - Request config
 * @returns Response data
 */
export const patchRequest = async <T = any>(
  axiosInstance: AxiosInstance,
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await axiosInstance.patch(url, data, config);
  return extractResponseData<T>(response);
};

/**
 * Create a DELETE request helper
 *
 * @param axiosInstance - Axios instance
 * @param url - Request URL
 * @param config - Request config
 * @returns Response data
 */
export const deleteRequest = async <T = any>(
  axiosInstance: AxiosInstance,
  url: string,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await axiosInstance.delete(url, config);
  return extractResponseData<T>(response);
};

/**
 * Merge axios request configs
 *
 * @param configs - Configs to merge
 * @returns Merged config
 */
export const mergeConfigs = (
  ...configs: (AxiosRequestConfig | undefined)[]
): AxiosRequestConfig => {
  const merged: AxiosRequestConfig = {};

  configs.filter(Boolean).forEach((config) => {
    if (config?.headers) {
      merged.headers = { ...merged.headers, ...config.headers };
    }
    if (config?.params) {
      merged.params = { ...merged.params, ...config.params };
    }
    Object.keys(config || {}).forEach((key) => {
      if (key !== 'headers' && key !== 'params') {
        (merged as any)[key] = (config as any)[key];
      }
    });
  });

  return merged;
};

/**
 * Handle API errors consistently
 *
 * @param error - Error object
 * @param defaultMessage - Default error message
 * @returns Error message string
 */
export const handleApiError = (
  error: any,
  defaultMessage = 'An error occurred'
): string => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return defaultMessage;
};

/**
 * Check if response indicates success
 *
 * @param response - API response
 * @returns Boolean indicating success
 */
export const isSuccessResponse = (response: any): boolean => {
  // Check explicit success field
  if (response?.success !== undefined) {
    return response.success === true;
  }

  // Check for error field
  if (response?.error !== undefined) {
    return response.error === null || response.error === false;
  }

  // Default to true if no error indicators
  return true;
};
