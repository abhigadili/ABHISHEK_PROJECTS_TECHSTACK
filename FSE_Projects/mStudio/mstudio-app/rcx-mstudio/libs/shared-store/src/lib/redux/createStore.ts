import {
  configureStore,
  Reducer,
  ConfigureStoreOptions,
  combineReducers,
} from '@reduxjs/toolkit';
import { persistStore } from 'redux-persist';
import { StoreConfig, StoreWithPersist } from '../types/store.types';
import {
  createPersistedReducers,
  DEFAULT_PERSIST_IGNORED_ACTIONS,
  DEFAULT_PERSIST_IGNORED_PATHS,
} from '../utils/persist.utils';

/**
 * Create a configured Redux store with optional persistence
 *
 * @param config - Store configuration options
 * @returns Store with optional persistor
 *
 * @example
 * ```typescript
 * // Without persistence
 * const { store } = createReduxStore({
 *   reducer: { auth: authReducer, user: userReducer },
 *   storeId: 'myApp',
 * });
 *
 * // With persistence
 * const { store, persistor } = createReduxStore({
 *   reducer: { auth: authReducer, user: userReducer },
 *   enablePersist: true,
 *   persistConfigs: {
 *     auth: { key: 'auth', whitelist: ['isAuthenticated', 'token'] },
 *     user: { key: 'user', whitelist: ['profile'] },
 *   },
 *   storeId: 'myApp',
 * });
 * ```
 */
export const createReduxStore = <S = any>(
  config: StoreConfig<S>
): StoreWithPersist<S> => {
  const {
    reducer,
    middleware = [],
    devTools = true,
    storeId,
    enablePersist = false,
    persistConfigs = {},
    ignoredActions = [],
    ignoredPaths = [],
  } = config;

  // Prepare reducers with persistence if enabled
  let finalReducer: Reducer<S> | Record<string, Reducer>;

  if (enablePersist && Object.keys(persistConfigs).length > 0) {
    // Create persisted reducers
    const reducerMap = typeof reducer === 'function'
      ? { root: reducer }
      : reducer as Record<string, Reducer>;

    const persistedReducerMap = createPersistedReducers(
      persistConfigs,
      reducerMap
    );

    finalReducer = combineReducers(persistedReducerMap) as Reducer<S>;
  } else {
    finalReducer = reducer;
  }

  // Configure middleware with serializable check for persist
  const storeOptions: ConfigureStoreOptions<S> = {
    reducer: finalReducer as any,
    middleware: (getDefaultMiddleware) => {
      const defaultMiddleware = getDefaultMiddleware({
        serializableCheck: enablePersist
          ? {
              ignoredActions: [
                ...DEFAULT_PERSIST_IGNORED_ACTIONS,
                ...ignoredActions,
              ],
              ignoredActionPaths: [...DEFAULT_PERSIST_IGNORED_PATHS, ...ignoredPaths],
              ignoredPaths: [...DEFAULT_PERSIST_IGNORED_PATHS, ...ignoredPaths],
            }
          : true,
      });

      return defaultMiddleware.concat(middleware);
    },
    devTools: devTools ? { name: storeId || 'Redux Store' } : false,
  };

  // Create the store
  const store = configureStore(storeOptions);

  // Mark store with identifier for debugging
  if (storeId) {
    (store as any)[`_${storeId}Store`] = true;
  }

  // Create persistor if persistence is enabled
  let persistor;
  if (enablePersist) {
    persistor = persistStore(store);
  }

  return {
    store,
    persistor,
    RootState: undefined as any,
    AppDispatch: undefined as any,
  };
};

/**
 * Extract typed hooks from store
 *
 * @example
 * ```typescript
 * const { store } = createReduxStore({ ... });
 * export type RootState = ReturnType<typeof store.getState>;
 * export type AppDispatch = typeof store.dispatch;
 * ```
 */
export const createStoreTypes = <S = any>(store: any) => {
  return {
    RootState: undefined as unknown as S,
    AppDispatch: undefined as unknown as typeof store.dispatch,
  };
};
