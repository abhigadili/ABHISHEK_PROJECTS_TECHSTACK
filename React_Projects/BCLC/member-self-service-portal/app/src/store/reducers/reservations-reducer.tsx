import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Reservation } from '../../types';

interface ReservationsState {
    resrevations: Reservation[];
}

const initialState: ReservationsState = {
  resrevations: [],
};

const reservationsSlice = createSlice({
  name: 'reservations',
  initialState,
  reducers: {
    setStoreReservations: (state, action: PayloadAction<Reservation[]>) => {
      state.resrevations = action.payload
    },
  },
});

export const { setStoreReservations } = reservationsSlice.actions;
export default reservationsSlice.reducer;
