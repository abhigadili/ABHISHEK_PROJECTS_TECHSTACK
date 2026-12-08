import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ToasterState {
  type: 'info' | 'success' | 'warning' | 'error' | '';
  message: string;
};

interface MemberState {
  loyaltyID: any;
  member: any;
  showAppWrapperSideNav: boolean;
  showToasterTypeAndMessage: ToasterState;
}

const initialState: MemberState = {
  loyaltyID: null,
  member: null,
  showAppWrapperSideNav: true,
  showToasterTypeAndMessage: { type: '', message: '' },
};

const memberSlice = createSlice({
  name: 'member',
  initialState,
  reducers: {
    setLoyaltyID: (state, action: PayloadAction<any>) => {
      state.loyaltyID = action.payload;
    },
    setMember: (state, action: PayloadAction<any>) => {
      state.member = action.payload;
    },
    setAppWrapperShowSideNav: (state, action: PayloadAction<boolean>) => {
      state.showAppWrapperSideNav = action.payload;
    },
    setShowToasterTypeAndMessage: (state, action: PayloadAction<ToasterState>) => {
      state.showToasterTypeAndMessage = action.payload;
    },
    resetMember: (state) => {
      return initialState;
    },
  },
});

export const {
  setLoyaltyID,
  setMember,
  setAppWrapperShowSideNav,
  setShowToasterTypeAndMessage,
  resetMember,
} = memberSlice.actions;

export default memberSlice.reducer;

