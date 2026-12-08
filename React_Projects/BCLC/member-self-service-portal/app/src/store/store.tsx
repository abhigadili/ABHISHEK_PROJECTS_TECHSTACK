import { configureStore } from '@reduxjs/toolkit';
import locationSlice from './reducers/location-reducer';
import memberReducer from './reducers/member-reducer';
import reservationsSlice from './reducers/reservations-reducer';

export const store = configureStore({
  reducer: {
    member: memberReducer,
    location: locationSlice,
    reservations: reservationsSlice,
  },
});

// Infer types for RootState and AppDispatch
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
