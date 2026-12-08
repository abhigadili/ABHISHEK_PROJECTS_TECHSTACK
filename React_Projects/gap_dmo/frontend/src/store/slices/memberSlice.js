import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchMemberData } from '../../services/memberService';

export const refreshMemberData = createAsyncThunk(
  'member/refreshData',
  async (loyaltyId) => {
    const response = await fetchMemberData(loyaltyId);
    return response;
  }
);

const initialState = {
  data: null,
  status: 'idle',
  error: null
};

const memberSlice = createSlice({
  name: 'member',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(refreshMemberData.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(refreshMemberData.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.data = action.payload;
        state.error = null;
      })
      .addCase(refreshMemberData.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  }
});

export default memberSlice.reducer;