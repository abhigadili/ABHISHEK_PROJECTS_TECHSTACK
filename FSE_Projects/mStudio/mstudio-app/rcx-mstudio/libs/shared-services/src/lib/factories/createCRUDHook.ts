import { useCallback } from 'react';
import { AxiosRequestConfig } from 'axios';
import { CRUDServiceConfig, QueryOptions } from '../types/service.types';
import { createCRUDService } from './createCRUDService';

/**
 * CRUD hook return type
 */
export interface CRUDHook<T = any> {
  /** List/query items */
  list: (options?: QueryOptions) => Promise<T[]>;

  /** Get single item by ID */
  get: (id: string, options?: QueryOptions) => Promise<T>;

  /** Create new item */
  create: (data: Partial<T>, config?: AxiosRequestConfig) => Promise<T>;

  /** Update existing item */
  update: (
    id: string,
    data: Partial<T>,
    config?: AxiosRequestConfig
  ) => Promise<T>;

  /** Delete item by ID */
  deleteItem: (id: string, config?: AxiosRequestConfig) => Promise<any>;
}

/**
 * Create a React hook for CRUD operations
 *
 * @param config - CRUD service configuration
 * @returns React hook that returns CRUD methods wrapped with useCallback
 *
 * @example
 * ```typescript
 * import { createCRUDHook } from '@rcx-mstudio/shared-services';
 * import axiosInstance from './axiosInstance';
 *
 * // Create the hook
 * export const useUsers = createCRUDHook({
 *   basePath: '/api/users',
 *   axiosInstance,
 * });
 *
 * // Use in component
 * function UsersComponent() {
 *   const { list, get, create, update, deleteItem } = useUsers();
 *
 *   const loadUsers = async () => {
 *     const users = await list({ limit: 10 });
 *     console.log(users);
 *   };
 *
 *   return <div>...</div>;
 * }
 * ```
 */
export const createCRUDHook = <T = any>(
  config: CRUDServiceConfig
): (() => CRUDHook<T>) => {
  return () => {
    // Create the service (memoized by config)
    const service = createCRUDService<T>(config);

    // Wrap each method with useCallback
    const list = useCallback(
      (options?: QueryOptions) => service.list(options),
      [service]
    );

    const get = useCallback(
      (id: string, options?: QueryOptions) => service.get(id, options),
      [service]
    );

    const create = useCallback(
      (data: Partial<T>, requestConfig?: AxiosRequestConfig) =>
        service.create(data, requestConfig),
      [service]
    );

    const update = useCallback(
      (id: string, data: Partial<T>, requestConfig?: AxiosRequestConfig) =>
        service.update(id, data, requestConfig),
      [service]
    );

    const deleteItem = useCallback(
      (id: string, requestConfig?: AxiosRequestConfig) =>
        service.delete(id, requestConfig),
      [service]
    );

    return {
      list,
      get,
      create,
      update,
      deleteItem,
    };
  };
};
