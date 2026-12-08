import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User, ServerInfo, UserPermissions } from '../../types/models';
import { setUserPermissions } from './memberAccountSlice';

interface AuthState {
  user: User | any;
  appoloExists: boolean;
  oktaEnabled: string;
  orgName: string;
  serverInfo: ServerInfo;
  userPermissions: UserPermissions;
}

const initialState: AuthState = {
  user: {},
  appoloExists: false,
  oktaEnabled: 'false',
  orgName: '',
  serverInfo: {} as ServerInfo,
  userPermissions: {} as UserPermissions
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | any>) => {
      state.user = action.payload;
    },
    setAppoloExists: (state, action: PayloadAction<boolean>) => {
      state.appoloExists = action.payload;
    },
    setOktaEnabled: (state, action: PayloadAction<string>) => {
      state.oktaEnabled = action.payload;
    },
    setOrgName: (state, action: PayloadAction<string>) => {
      state.orgName = action.payload;
    },
    setServerInfo: (state, action: PayloadAction<ServerInfo>) => {
      state.serverInfo = action.payload;
    },
    setUserPermissions: (state, action: PayloadAction<UserPermissions>) => {
      state.userPermissions = action.payload;
    },
    resetAuth: (state) => {
      state.user = {};
      state.appoloExists = false;
      state.oktaEnabled = 'false';
      state.orgName = '';
      state.serverInfo = {} as ServerInfo;
      state.userPermissions = {} as UserPermissions;
    },
  },
});

export const {
  setUser,
  setAppoloExists,
  setOktaEnabled,
  setOrgName,
  setServerInfo,
  resetAuth,
} = authSlice.actions;

export default authSlice.reducer;

