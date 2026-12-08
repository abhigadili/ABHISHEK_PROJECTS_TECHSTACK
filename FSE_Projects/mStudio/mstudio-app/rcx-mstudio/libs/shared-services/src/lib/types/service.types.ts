import { AxiosInstance, AxiosRequestConfig } from 'axios';

/**
 * Base configuration for creating a service
 */
export interface ServiceConfig {
  /** Base API path for this service (e.g., '/api/users') */
  basePath: string;

  /** Axios instance to use for requests */
  axiosInstance: AxiosInstance;

  /** Custom headers to include in all requests */
  headers?: Record<string, string>;

  /** Default request configuration */
  defaultConfig?: AxiosRequestConfig;
}

/**
 * CRUD service configuration
 */
export interface CRUDServiceConfig extends ServiceConfig {
  /** Custom endpoint names (optional overrides) */
  endpoints?: {
    list?: string;
    get?: string;
    create?: string;
    update?: string;
    delete?: string;
  };

  /** ID field name (default: '_id') */
  idField?: string;

  /** Whether to use PATCH for updates (default: true) */
  usePatch?: boolean;
}

/**
 * Options for list/query operations
 */
export interface QueryOptions {
  /** Query parameters */
  query?: string | Record<string, any>;

  /** Fields to populate */
  populate?: string | Record<string, any>;

  /** Fields to select */
  select?: string | string[];

  /** Sort options */
  sort?: string | Record<string, any>;

  /** Limit results */
  limit?: number;

  /** Skip results */
  skip?: number;

  /** Additional custom params */
  [key: string]: any;
}

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  success?: boolean;
  error?: any;
}

/**
 * Service method that returns a promise
 */
export type ServiceMethod<TParams = any, TResult = any> = (
  params?: TParams,
  config?: AxiosRequestConfig
) => Promise<TResult>;

/**
 * Base CRUD service interface
 */
export interface CRUDService<T = any> {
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
  delete: (id: string, config?: AxiosRequestConfig) => Promise<any>;
}

/**
 * Service hook return type
 */
export type ServiceHook<T> = () => T;

/**
 * Request builder function type
 */
export type RequestBuilder<TParams = any, TResult = any> = (
  axiosInstance: AxiosInstance,
  params?: TParams,
  config?: AxiosRequestConfig
) => Promise<TResult>;
