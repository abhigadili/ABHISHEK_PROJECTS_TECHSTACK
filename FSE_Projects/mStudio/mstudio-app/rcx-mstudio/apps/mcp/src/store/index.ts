import { configureStore } from '@reduxjs/toolkit';
import memberAccountReducer from './slices/memberAccountSlice';
import authReducer from './slices/authSlice';
import memberReducer from './slices/memberSlice';
import uiConfigReducer from './slices/uiConfigSlice';

export const store = configureStore({
  reducer: {
    memberAccount: memberAccountReducer,
    member: memberReducer,
    uiConfig: uiConfigReducer,
    authMcp: authReducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

