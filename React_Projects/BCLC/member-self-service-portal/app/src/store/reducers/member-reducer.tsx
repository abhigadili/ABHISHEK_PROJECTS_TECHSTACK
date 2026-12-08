import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface MemberState {
  member: any;
}

const initialState: MemberState = {
  member: {},
};

const memberSlice = createSlice({
  name: 'member',
  initialState,
  reducers: {
    setMember: (state, action: PayloadAction<any>) => {
      state.member = action.payload;
    },
  },
});

export const { setMember } = memberSlice.actions;
export default memberSlice.reducer;
