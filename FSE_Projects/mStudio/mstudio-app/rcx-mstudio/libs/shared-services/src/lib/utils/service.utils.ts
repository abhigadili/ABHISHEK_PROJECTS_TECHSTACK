import { AxiosRequestConfig } from 'axios';

/**
 * Create a query string from an object
 *
 * @param obj - Object to convert
 * @returns JSON stringified query
 */
export const createQueryString = (obj: Record<string, any>): string => {
  return JSON.stringify(obj);
};

/**
 * Create a populate string from fields
 *
 * @param fields - Fields to populate (can be string, array, or object)
 * @returns Populate string
 */
export const createPopulateString = (
  fields: string | string[] | Record<string, any>
): string => {
  if (typeof fields === 'string') {
    return fields;
  }
  if (Array.isArray(fields)) {
    return fields.join(' ');
  }
  return JSON.stringify(fields);
};

/**
 * Create axios config with validation query parameter
 *
 * @param validate - Whether to enable validation
 * @returns Axios config with query param
 */
export const withValidation = (validate = true): AxiosRequestConfig => {
  return {
    params: {
      query: JSON.stringify({ validation: validate }),
    },
  };
};

/**
 * Append query string to URL
 *
 * @param url - Base URL
 * @param query - Query object or string
 * @returns URL with query string
 */
export const appendQuery = (
  url: string,
  query: string | Record<string, any>
): string => {
  const queryString =
    typeof query === 'string' ? query : createQueryString(query);
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}query=${encodeURIComponent(queryString)}`;
};

/**
 * Create pagination params
 *
 * @param page - Page number (1-indexed)
 * @param pageSize - Number of items per page
 * @returns Params object with skip and limit
 */
export const createPaginationParams = (
  page: number,
  pageSize: number
): { skip: number; limit: number } => {
  return {
    skip: (page - 1) * pageSize,
    limit: pageSize,
  };
};

/**
 * Create sort params
 *
 * @param field - Field to sort by
 * @param order - Sort order ('asc' or 'desc')
 * @returns Sort params object
 */
export const createSortParams = (
  field: string,
  order: 'asc' | 'desc' = 'asc'
): Record<string, number> => {
  return {
    [field]: order === 'asc' ? 1 : -1,
  };
};

/**
 * Batch requests with Promise.all
 *
 * @param requests - Array of request promises
 * @returns Array of results
 */
export const batchRequests = async <T = any>(
  requests: Promise<T>[]
): Promise<T[]> => {
  return Promise.all(requests);
};

/**
 * Batch requests with Promise.allSettled (doesn't fail if one fails)
 *
 * @param requests - Array of request promises
 * @returns Array of results with status
 */
export const batchRequestsSafe = async <T = any>(
  requests: Promise<T>[]
): Promise<PromiseSettledResult<T>[]> => {
  return Promise.allSettled(requests);
};

/**
 * Retry a request with exponential backoff
 *
 * @param fn - Function to retry
 * @param maxRetries - Maximum number of retries (default: 3)
 * @param delayMs - Initial delay in milliseconds (default: 1000)
 * @returns Result of the function
 */
export const retryRequest = async <T = any>(
  fn: () => Promise<T>,
  maxRetries = 3,
  delayMs = 1000
): Promise<T> => {
  let lastError: any;

  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (i < maxRetries) {
        // Wait with exponential backoff
        await new Promise((resolve) =>
          setTimeout(resolve, delayMs * Math.pow(2, i))
        );
      }
    }
  }

  throw lastError;
};

/**
 * Create a debounced request function
 *
 * @param fn - Function to debounce
 * @param delayMs - Delay in milliseconds
 * @returns Debounced function
 */
export const debounceRequest = <T extends (...args: any[]) => any>(
  fn: T,
  delayMs = 300
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;

  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delayMs);
  };
};

/**
 * Create a throttled request function
 *
 * @param fn - Function to throttle
 * @param limitMs - Time limit in milliseconds
 * @returns Throttled function
 */
export const throttleRequest = <T extends (...args: any[]) => any>(
  fn: T,
  limitMs = 1000
): ((...args: Parameters<T>) => void) => {
  let lastRun = 0;

  return (...args: Parameters<T>) => {
    const now = Date.now();

    if (now - lastRun >= limitMs) {
      fn(...args);
      lastRun = now;
    }
  };
};

/**
 * Create URL with path segments
 *
 * @param base - Base URL
 * @param segments - Path segments
 * @returns Complete URL
 */
export const createUrl = (base: string, ...segments: (string | number)[]): string => {
  const cleanBase = base.replace(/\/$/, '');
  const cleanSegments = segments
    .filter((s) => s !== undefined && s !== null)
    .map((s) => String(s).replace(/^\/|\/$/g, ''));

  return [cleanBase, ...cleanSegments].join('/');
};

/**
 * Parse error response to get error message
 *
 * @param error - Error object
 * @param defaultMessage - Default message if no error message found
 * @returns Error message string
 */
export const parseErrorMessage = (
  error: any,
  defaultMessage = 'An error occurred'
): string => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.response?.data?.error) {
    return typeof error.response.data.error === 'string'
      ? error.response.data.error
      : error.response.data.error.message || defaultMessage;
  }
  if (error?.message) {
    return error.message;
  }
  return defaultMessage;
};

/**
 * Check if error is a network error
 *
 * @param error - Error object
 * @returns Boolean indicating if it's a network error
 */
export const isNetworkError = (error: any): boolean => {
  return (
    error?.message === 'Network Error' ||
    error?.code === 'ECONNABORTED' ||
    !error?.response
  );
};

/**
 * Check if error is an authentication error
 *
 * @param error - Error object
 * @returns Boolean indicating if it's an auth error
 */
export const isAuthError = (error: any): boolean => {
  return error?.response?.status === 401 || error?.response?.status === 403;
};
