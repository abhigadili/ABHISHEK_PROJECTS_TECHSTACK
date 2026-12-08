import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchTierPolicies } from '../../services/tierService';
import { fetchPursePolicies } from '../../services/purseService';

// Thunk for fetching tier policies
export const fetchTierPoliciesThunk = createAsyncThunk(
  'policies/fetchTierPolicies',
  async () => {
    const response = await fetchTierPolicies();
    return response;
  }
);

// Thunk for fetching purse policies
export const fetchPursePoliciesThunk = createAsyncThunk(
  'policies/fetchPursePolicies',
  async () => {
    const response = await fetchPursePolicies();
    return response;
  }
);

const initialState = {
  tierPolicies: [],
  pursePolicies: [],
  status: {
    tier: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    purse: 'idle'
  },
  error: {
    tier: null,
    purse: null
  }
};

const policiesSlice = createSlice({
  name: 'policies',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Tier Policies
      .addCase(fetchTierPoliciesThunk.pending, (state) => {
        state.status.tier = 'loading';
      })
      .addCase(fetchTierPoliciesThunk.fulfilled, (state, action) => {
        state.status.tier = 'succeeded';
        state.tierPolicies = action.payload;
      })
      .addCase(fetchTierPoliciesThunk.rejected, (state, action) => {
        state.status.tier = 'failed';
        state.error.tier = action.error.message;
      })
      // Purse Policies
      .addCase(fetchPursePoliciesThunk.pending, (state) => {
        state.status.purse = 'loading';
      })
      .addCase(fetchPursePoliciesThunk.fulfilled, (state, action) => {
        state.status.purse = 'succeeded';
        state.pursePolicies = action.payload;
      })
      .addCase(fetchPursePoliciesThunk.rejected, (state, action) => {
        state.status.purse = 'failed';
        state.error.purse = action.error.message;
      });
  }
});

export default policiesSlice.reducer;