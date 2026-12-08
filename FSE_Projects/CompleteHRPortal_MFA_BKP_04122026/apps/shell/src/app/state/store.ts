import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
import type { SessionUser } from '@hrp/remote-contract';

/** Redux Toolkit: authentication + permissions (global, cross-module state). Server data lives in TanStack Query. */
interface AuthState {
  status: 'booting' | 'anonymous' | 'authenticated';
  user: SessionUser | null;
  expiredNotice: boolean;
}
const initial: AuthState = { status: 'booting', user: null, expiredNotice: false };

const authSlice = createSlice({
  name: 'auth',
  initialState: initial,
  reducers: {
    setUser(s, a: PayloadAction<SessionUser | null>) {
      const had = s.user !== null;
      s.user = a.payload;
      s.status = a.payload ? 'authenticated' : 'anonymous';
      s.expiredNotice = !a.payload && had && s.expiredNotice;
    },
    sessionExpired(s) {
      s.expiredNotice = true;
    },
    clearNotice(s) {
      s.expiredNotice = false;
    },
  },
});
export const { setUser, sessionExpired, clearNotice } = authSlice.actions;
export const store = configureStore({ reducer: { auth: authSlice.reducer } });
export type RootState = ReturnType<typeof store.getState>;
export const useAppDispatch = () => useDispatch<typeof store.dispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
