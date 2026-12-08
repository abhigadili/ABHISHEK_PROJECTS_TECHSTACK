import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Location{
  name: string; 
  number: string;
  type?: string;
  operator?: string;
}

interface LocationState {
  location: Location;
}

const initialState: LocationState = {
  location: {name: '', number: '', type: '', operator: ''}
};

const locatoinSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setLocation: (state, action: PayloadAction<Location>) => {
        state.location = action.payload;
    }
  },
});

export const { setLocation } = locatoinSlice.actions;
export default locatoinSlice.reducer;
