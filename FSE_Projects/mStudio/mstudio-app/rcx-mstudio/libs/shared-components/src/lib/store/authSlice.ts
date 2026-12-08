import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  isAuthenticated: boolean;
}

// Function to validate authentication token
export const validateAuthToken = (): boolean => {
  if (typeof window === 'undefined') {
    return false; // Server-side rendering
  }
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  return !!token;
};

const initialState: AuthState = {
  isAuthenticated: validateAuthToken(),
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticated: (state, action: PayloadAction<boolean>) => {
      state.isAuthenticated = action.payload;
    },
    login: state => {
      state.isAuthenticated = true; 
    },
    logout: state => {
      state.isAuthenticated = false;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('org');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      sessionStorage.removeItem('org');
    },
    validateAuth: state => {
      state.isAuthenticated = validateAuthToken();
    },
  },
});

export const { setAuthenticated, login, logout, validateAuth } =
  authSlice.actions;
export default authSlice.reducer;
