import { Reducer } from '@reduxjs/toolkit';
import { persistReducer, PersistConfig } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { SlicePersistConfig } from '../types/store.types';

/**
 * Create a persist configuration for a Redux slice
 *
 * @param config - Slice persistence configuration
 * @returns Redux persist config
 */
export const createPersistConfig = (
  config: SlicePersistConfig
): PersistConfig<any> => {
  const {
    key,
    whitelist,
    blacklist,
    storage: customStorage,
    version = 0,
    migrate,
  } = config;

  return {
    key,
    storage: customStorage || storage,
    whitelist,
    blacklist,
    version,
    migrate,
  };
};

/**
 * Create a persisted reducer from a reducer and config
 *
 * @param config - Slice persistence configuration
 * @param reducer - Redux reducer to persist
 * @returns Persisted reducer
 */
export const createPersistedReducer = <S = any>(
  config: SlicePersistConfig,
  reducer: Reducer<S>
): Reducer<S> => {
  const persistConfig = createPersistConfig(config);
  return persistReducer(persistConfig, reducer) as Reducer<S>;
};

/**
 * Create multiple persisted reducers from a configuration map
 *
 * @param configs - Map of slice names to persistence configs
 * @param reducers - Map of slice names to reducers
 * @returns Map of slice names to persisted reducers
 */
export const createPersistedReducers = (
  configs: Record<string, SlicePersistConfig>,
  reducers: Record<string, Reducer>
): Record<string, Reducer> => {
  const persistedReducers: Record<string, Reducer> = {};

  Object.keys(configs).forEach((key) => {
    if (reducers[key]) {
      persistedReducers[key] = createPersistedReducer(configs[key], reducers[key]);
    } else {
      console.warn(`[createPersistedReducers] No reducer found for key: ${key}`);
    }
  });

  // Add non-persisted reducers
  Object.keys(reducers).forEach((key) => {
    if (!persistedReducers[key]) {
      persistedReducers[key] = reducers[key];
    }
  });

  return persistedReducers;
};

/**
 * Default ignored actions for redux-persist serializable check
 */
export const DEFAULT_PERSIST_IGNORED_ACTIONS = [
  'persist/PERSIST',
  'persist/REHYDRATE',
  'persist/PAUSE',
  'persist/PURGE',
  'persist/REGISTER',
];

/**
 * Default ignored paths for serializable check
 */
export const DEFAULT_PERSIST_IGNORED_PATHS = ['register', 'rehydrate'];
