import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import commonServiceReducer from './slices/commonServiceSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    commonService: commonServiceReducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
