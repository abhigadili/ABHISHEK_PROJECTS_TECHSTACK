import { Store, Reducer, Middleware } from '@reduxjs/toolkit';
import { Persistor, PersistConfig } from 'redux-persist';

/**
 * Configuration options for creating a Redux store
 */
export interface StoreConfig<S = any> {
  /** Root reducer or reducer object */
  reducer: Reducer<S> | Record<string, Reducer>;

  /** Additional middleware to add to the store */
  middleware?: Middleware[];

  /** Enable Redux DevTools (default: true) */
  devTools?: boolean;

  /** Store identifier for debugging */
  storeId?: string;

  /** Enable redux-persist */
  enablePersist?: boolean;

  /** Redux persist configurations for each slice */
  persistConfigs?: Record<string, SlicePersistConfig>;

  /** Actions to ignore in serializable check */
  ignoredActions?: string[];

  /** Paths to ignore in serializable check */
  ignoredPaths?: string[];
}

/**
 * Result from creating a store with persistence
 */
export interface StoreWithPersist<S = any> {
  /** Configured Redux store */
  store: Store<S>;

  /** Redux persist persistor (only if persistence enabled) */
  persistor?: Persistor;

  /** Root state type */
  RootState?: S;

  /** App dispatch type */
  AppDispatch?: any;
}

/**
 * Configuration for a persisted reducer slice
 */
export interface SlicePersistConfig {
  /** Slice key in the store */
  key: string;

  /** Properties to persist (whitelist) */
  whitelist?: string[];

  /** Properties to exclude from persistence (blacklist) */
  blacklist?: string[];

  /** Custom storage engine (defaults to localStorage) */
  storage?: any;

  /** Version number for migrations */
  version?: number;

  /** Migration function */
  migrate?: (state: any, version: number) => Promise<any>;
}
