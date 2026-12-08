import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  selectedLocation: null,
  locations: []
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setSelectedLocation(state, action) {
      state.selectedLocation = action.payload;
    },
    setLocations(state, action) {
      state.locations = action.payload;
      // Set first location as selected if none is selected
      if (!state.selectedLocation && action.payload.length > 0) {
        state.selectedLocation = action.payload[0];
      }
    }
  }
});

export const { setSelectedLocation, setLocations } = locationSlice.actions;
export default locationSlice.reducer;