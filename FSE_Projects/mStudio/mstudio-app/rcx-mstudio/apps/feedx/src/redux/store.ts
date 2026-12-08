import { createReduxStore } from '@rcx-mstudio/shared-store';
import authReducer from './slices/authSlice';
import commonServiceReducer from './slices/commonServiceSlice';

// Configure and create Redux store with persistence
const { store: reduxStore, persistor: reduxPersistor } = createReduxStore({
  reducer: {
    auth: authReducer,
    commonService: commonServiceReducer,
  },
  enablePersist: true,
  persistConfigs: {
    auth: {
      key: 'auth',
      whitelist: ['isAuthenticated', 'token', 'isSideBarOpened'],
    },
    commonService: {
      key: 'commonService',
      whitelist: ['permissions'],
    },
  },
  storeId: 'feedx',
  devTools: true,
});

// Export store and persistor
export const store = reduxStore;
export const persistor = reduxPersistor;

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
