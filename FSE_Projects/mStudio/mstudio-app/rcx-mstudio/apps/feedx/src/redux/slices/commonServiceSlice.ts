import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CommonService {
  permissions: any;
  serverInfo: any;
}

const initialState: CommonService = {
  permissions: {},
  serverInfo: null,
};

export const commonServiceSlice = createSlice({
  name: 'commonService',
  initialState,
  reducers: {
    setPermissions: (state, action: PayloadAction<{ permissions: any }>) => {
      state.permissions = action.payload.permissions || {};
    },
    setServerInfo: (state, action: PayloadAction<{ serverInfo: any }>) => {
      state.serverInfo = action.payload.serverInfo || null;
    },
  },
});

export const { setPermissions, setServerInfo } = commonServiceSlice.actions;

export default commonServiceSlice.reducer;
