import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Member, MemberProgram, UserPermissions } from '../../types/models';

interface MemberAccountState {
  memberId: string;
  memberPrograms: MemberProgram[];
  memberHasAccount: boolean;
  activeMemberInfo: Member;
  linkedMembers: Member[];
  activeMemberLoyaltyId: string;
  userPermissions: UserPermissions;
  hasDisabledSegment: boolean;
  permissions: UserPermissions;
}

const initialState: MemberAccountState = {
  memberId: '',
  memberPrograms: [],
  memberHasAccount: false,
  activeMemberInfo: {} as Member,
  linkedMembers: [],
  activeMemberLoyaltyId: '',
  userPermissions: {},
  hasDisabledSegment: false,
  permissions: {},
};

const memberAccountSlice = createSlice({
  name: 'memberAccount',
  initialState,
  reducers: {
    setMemberId: (state, action: PayloadAction<string>) => {
      state.memberId = action.payload;
    },
    setMemberPrograms: (state, action: PayloadAction<MemberProgram[]>) => {
      state.memberPrograms = action.payload;
    },
    setMemberHasAccount: (state, action: PayloadAction<boolean>) => {
      state.memberHasAccount = action.payload;
    },
    setActiveMemberInfo: (state, action: PayloadAction<Member>) => {
      state.activeMemberInfo = action.payload;
    },
    setLinkedMembers: (state, action: PayloadAction<Member[]>) => {
      state.linkedMembers = action.payload;
    },
    setActiveMemberLoyaltyId: (state, action: PayloadAction<string>) => {
      state.activeMemberLoyaltyId = action.payload;
    },
    setUserPermissions: (state, action: PayloadAction<UserPermissions>) => {
      state.userPermissions = action.payload;
    },
    setHasDisabledSegment: (state, action: PayloadAction<boolean>) => {
      state.hasDisabledSegment = action.payload;
    },
    setPermissions: (state, action: PayloadAction<UserPermissions>) => {
      state.permissions = action.payload;
    },
    resetMemberAccount: (state) => {
      return initialState;
    },
  },
});

export const {
  setMemberId,
  setMemberPrograms,
  setMemberHasAccount,
  setActiveMemberInfo,
  setLinkedMembers,
  setActiveMemberLoyaltyId,
  setUserPermissions,
  setHasDisabledSegment,
  setPermissions,
  resetMemberAccount,
} = memberAccountSlice.actions;

export default memberAccountSlice.reducer;

