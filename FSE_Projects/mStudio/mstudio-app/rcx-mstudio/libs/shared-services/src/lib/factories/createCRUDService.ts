import { AxiosRequestConfig } from 'axios';
import { CRUDService, CRUDServiceConfig, QueryOptions } from '../types/service.types';
import {
  buildPath,
  buildQueryParams,
  deleteRequest,
  getRequest,
  mergeConfigs,
  patchRequest,
  postRequest,
  putRequest,
} from '../utils/api.utils';

/**
 * Create a CRUD service with standard REST operations
 *
 * @param config - Service configuration
 * @returns CRUD service object with list, get, create, update, delete methods
 *
 * @example
 * ```typescript
 * import { createCRUDService } from '@rcx-mstudio/shared-services';
 * import axiosInstance from './axiosInstance';
 *
 * const userService = createCRUDService({
 *   basePath: '/api/users',
 *   axiosInstance,
 * });
 *
 * // Use the service
 * const users = await userService.list({ limit: 10 });
 * const user = await userService.get('123');
 * const newUser = await userService.create({ name: 'John' });
 * const updated = await userService.update('123', { name: 'Jane' });
 * await userService.delete('123');
 * ```
 */
export const createCRUDService = <T = any>(
  config: CRUDServiceConfig
): CRUDService<T> => {
  const {
    basePath,
    axiosInstance,
    headers,
    defaultConfig,
    endpoints = {},
    usePatch = true,
  } = config;

  // Build default headers config
  const defaultHeaders = headers ? { headers } : {};

  /**
   * List/query items
   */
  const list = async (options?: QueryOptions): Promise<T[]> => {
    const url = endpoints.list || basePath;
    const params = buildQueryParams(options);
    const requestConfig = mergeConfigs(defaultConfig, defaultHeaders, {
      params,
    });

    return getRequest<T[]>(axiosInstance, url, requestConfig);
  };

  /**
   * Get single item by ID
   */
  const get = async (id: string, options?: QueryOptions): Promise<T> => {
    const url = buildPath(endpoints.get || basePath, id);
    const params = buildQueryParams(options);
    const requestConfig = mergeConfigs(defaultConfig, defaultHeaders, {
      params,
    });

    return getRequest<T>(axiosInstance, url, requestConfig);
  };

  /**
   * Create new item
   */
  const create = async (
    data: Partial<T>,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    const url = endpoints.create || basePath;
    const requestConfig = mergeConfigs(defaultConfig, defaultHeaders, config);

    return postRequest<T>(axiosInstance, url, data, requestConfig);
  };

  /**
   * Update existing item
   */
  const update = async (
    id: string,
    data: Partial<T>,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    const url = buildPath(endpoints.update || basePath, id);
    const requestConfig = mergeConfigs(defaultConfig, defaultHeaders, config);

    if (usePatch) {
      return patchRequest<T>(axiosInstance, url, data, requestConfig);
    }
    return putRequest<T>(axiosInstance, url, data, requestConfig);
  };

  /**
   * Delete item by ID
   */
  const deleteItem = async (
    id: string,
    config?: AxiosRequestConfig
  ): Promise<any> => {
    const url = buildPath(endpoints.delete || basePath, id);
    const requestConfig = mergeConfigs(defaultConfig, defaultHeaders, config);

    return deleteRequest(axiosInstance, url, requestConfig);
  };

  return {
    list,
    get,
    create,
    update,
    delete: deleteItem,
  };
};
