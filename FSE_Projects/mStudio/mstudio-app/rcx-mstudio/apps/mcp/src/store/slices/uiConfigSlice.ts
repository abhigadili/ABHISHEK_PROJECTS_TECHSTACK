import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UiConfig } from '../../types/models';

interface UiConfigState {
  config: UiConfig;
  org: string | null;
  plat: string | null;
  snap: { org: string | null; plat: string | null };
}

const initialState: UiConfigState = {
  config: {},
  org: null,
  plat: null,
  snap: { org: null, plat: null },
};

const uiConfigSlice = createSlice({
  name: 'uiConfig',
  initialState,
  reducers: {
    setConfig: (state, action: PayloadAction<UiConfig>) => {
      state.config = action.payload;
    },
    setOrg: (state, action: PayloadAction<string | null>) => {
      state.org = action.payload;
    },
    setPlat: (state, action: PayloadAction<string | null>) => {
      state.plat = action.payload;
    },
    setSnap: (state, action: PayloadAction<{ org: string | null; plat: string | null }>) => {
      state.snap = action.payload;
    },
    resetUiConfig: (state) => {
      return initialState;
    },
  },
});

export const {
  setConfig,
  setOrg,
  setPlat,
  setSnap,
  resetUiConfig,
} = uiConfigSlice.actions;

export default uiConfigSlice.reducer;

