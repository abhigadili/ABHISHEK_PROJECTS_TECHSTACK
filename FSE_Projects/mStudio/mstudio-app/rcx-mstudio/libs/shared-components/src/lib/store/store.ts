import { configureStore } from '@reduxjs/toolkit';
import appReducer from './appSlice';
import authReducer from './authSlice';
import commonServiceReducer from '../../../../../apps/feedx/src/redux/slices/commonServiceSlice';
import memberAccountReducer from '../../../../../apps/mcp/src/store/slices/memberAccountSlice';
import authReducerMcp from '../../../../../apps/mcp/src/store/slices/authSlice';
import memberReducer from '../../../../../apps/mcp/src/store/slices/memberSlice';
import uiConfigReducer from '../../../../../apps/mcp/src/store/slices/uiConfigSlice';

export const store = configureStore({
  reducer: {
    app: appReducer,
    auth: authReducer,
    commonService: commonServiceReducer,
    memberAccount: memberAccountReducer,
    authMcp: authReducerMcp,
    member: memberReducer,
    uiConfig: uiConfigReducer,
  },
});
(store as any)._sharedStore = true;

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
