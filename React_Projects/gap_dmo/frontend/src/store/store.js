import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './slices/cartSlice';
import productsReducer from './slices/productsSlice';
import brandsReducer from './slices/brandsSlice';
import ordersReducer from './slices/ordersSlice';
import policiesReducer from './slices/policiesSlice';
import memberReducer from './slices/memberSlice';
import returnReducer from './slices/returnSlice';
import locationReducer from './slices/locationSlice';

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    products: productsReducer,
    brands: brandsReducer,
    orders: ordersReducer,
    policies: policiesReducer,
    member: memberReducer,
    return: returnReducer,
    location: locationReducer
  }
});