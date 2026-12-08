import { useCallback, useMemo } from 'react';
import { AxiosRequestConfig } from 'axios';
import { ServiceConfig, ServiceMethod, RequestBuilder } from '../types/service.types';
import { mergeConfigs } from '../utils/api.utils';

/**
 * Service methods definition
 */
export interface ServiceMethods {
  [key: string]: RequestBuilder<any, any>;
}

/**
 * Wrapped service methods with useCallback
 */
export type WrappedServiceMethods<T extends ServiceMethods> = {
  [K in keyof T]: ServiceMethod<Parameters<T[K]>[1], Awaited<ReturnType<T[K]>>>;
};

/**
 * Create a React hook that wraps service methods with useCallback
 *
 * @param config - Service configuration
 * @param methods - Object containing service method implementations
 * @returns React hook that returns wrapped service methods
 *
 * @example
 * ```typescript
 * import { createServiceHook } from '@rcx-mstudio/shared-services';
 * import axiosInstance from './axiosInstance';
 *
 * // Define service methods
 * const integrationMethods = {
 *   getList: async (axios, params) => {
 *     const response = await axios.get('/api/integrations', { params });
 *     return response.data;
 *   },
 *   publish: async (axios, id) => {
 *     const response = await axios.post(`/api/integrations/publish/${id}`);
 *     return response.data;
 *   },
 * };
 *
 * // Create the hook
 * export const useIntegrations = createServiceHook(
 *   { basePath: '/api/integrations', axiosInstance },
 *   integrationMethods
 * );
 *
 * // Use in component
 * const { getList, publish } = useIntegrations();
 * const integrations = await getList({ limit: 10 });
 * await publish('integration-id');
 * ```
 */
export const createServiceHook = <T extends ServiceMethods>(
  config: ServiceConfig,
  methods: T
): (() => WrappedServiceMethods<T>) => {
  return () => {
    const { axiosInstance, headers, defaultConfig } = config;

    // Build default request config
    const baseConfig = useMemo(() => {
      const headerConfig = headers ? { headers } : {};
      return mergeConfigs(defaultConfig, headerConfig);
    }, []);

    // Wrap each method with useCallback
    const wrappedMethods = {} as WrappedServiceMethods<T>;

    Object.keys(methods).forEach((key) => {
      const method = methods[key];

      // eslint-disable-next-line react-hooks/rules-of-hooks
      wrappedMethods[key as keyof T] = useCallback(
        async (params?: any, config?: AxiosRequestConfig) => {
          const requestConfig = mergeConfigs(baseConfig, config);
          return method(axiosInstance, params, requestConfig);
        },
        [axiosInstance, baseConfig, method]
      ) as any;
    });

    return wrappedMethods;
  };
};

/**
 * Create a simple service hook with custom logic
 *
 * @param serviceFactory - Function that creates the service
 * @returns React hook
 *
 * @example
 * ```typescript
 * import { createSimpleServiceHook } from '@rcx-mstudio/shared-services';
 * import axiosInstance from './axiosInstance';
 *
 * export const useTemplates = createSimpleServiceHook((axios) => ({
 *   getTemplates: async (params) => {
 *     const response = await axios.get('/api/templates', { params });
 *     return response.data;
 *   },
 *   deleteTemplate: async (id) => {
 *     const response = await axios.delete(`/api/templates/${id}`);
 *     return response.data;
 *   },
 * }));
 * ```
 */
export const createSimpleServiceHook = <T extends Record<string, (...args: any[]) => any>>(
  serviceFactory: (axios: any) => T
): (() => T) => {
  return () => {
    const service = useMemo(() => serviceFactory, []);

    // Wrap each method with useCallback
    const wrappedService = {} as T;

    Object.keys(service).forEach((key) => {
      const method = service[key as keyof typeof service];

      // eslint-disable-next-line react-hooks/rules-of-hooks
      wrappedService[key as keyof T] = useCallback(
        method,
        [method]
      ) as T[keyof T];
    });

    return wrappedService;
  };
};
