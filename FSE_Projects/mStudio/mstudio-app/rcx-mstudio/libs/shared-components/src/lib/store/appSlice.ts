import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AppState {
  selectedApp: string;
}

const initialState: AppState = {
  selectedApp: '',
};

export const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setSelectedApp: (state, action: PayloadAction<string>) => {
      state.selectedApp = action.payload;
    },
  },
});

export const { setSelectedApp } = appSlice.actions;
export default appSlice.reducer;
