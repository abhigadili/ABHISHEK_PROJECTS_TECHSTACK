import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CommonService {
  permissions: any;
}

const initialState: CommonService = {
    permissions: {}
};

export const commonServiceSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setPermissions: (state, action: PayloadAction<{ permissions: any }>) => {
      return {
        ...state,
        permissions: action.payload.permissions,
      };
    },
  },
});

export const { setPermissions } = commonServiceSlice.actions;

export default commonServiceSlice.reducer;
