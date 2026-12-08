import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { AuthState, Folder, LoginCredentials, MemberInfo } from '../../types/member';
import api from '../../utils/api';
import { URLENUM } from '../../enums/url';
import { AggregateOptions } from '../../interfaces/QueryParamByNamedListName';

const initialState: AuthState = {
  member: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  selectedProgram: null,
  isSideBarMinimized: true,
  selectedPromoFolder: null,
  generatedSchema: null,
  pursePolicies: null,
  allPrograms: null,
  tierPolicies: null,
  rewardPolicies: null,
  productsNamedListEnums: null,
  locationsNamedListEnums: null,
  aggregaresEnumList: null
}

export const loginMember = createAsyncThunk(
  'auth/login',
  async (credentials: LoginCredentials) => {
    const response = await api.post<{ token: string; version: string; build: string; uiVersion: string;uiBuild: string; member: MemberInfo }>(`${URLENUM.API_URL}/${URLENUM.LOGIN}`, credentials);
    return response.data;
  }
)

export const logoutMember = createAsyncThunk(
  'auth/logout',
  async () => {
    sessionStorage.clear();
    return null;
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setMember: (state, action: PayloadAction<MemberInfo>) => {
      state.member = action.payload;
      state.isAuthenticated = true;
      if(state.member && sessionStorage.getItem('username')){
        state.member.UserName = sessionStorage.getItem('username')+'';
      }
    },
    clearMember: (state) => {
      state.member = null;
      state.isAuthenticated = false;
    },
    setSelectedProgram: (state, action: PayloadAction<string>) => {
      state.selectedProgram = action.payload;
    },
    setIsSideBarMinimized: (state, action: PayloadAction<boolean>) => {
      state.isSideBarMinimized = action.payload;
    },
    setSelectedPromoFolder: (state, action: PayloadAction<Folder>) => {
      state.selectedPromoFolder = action.payload;
    },
    setGeneratedSchema: (state, action: PayloadAction<any>) => {
      state.generatedSchema = action.payload;
    },
    setPursePolicies: (state, action: PayloadAction<any>) => {
      state.pursePolicies = action.payload;
    },
    setTierPolicies: (state, action: PayloadAction<any>) => {
      state.tierPolicies = action.payload;
    },
    setRewardPolicies: (state, action: PayloadAction<any>) => {
      state.rewardPolicies = action.payload;
    },
    setAllProgramsList: (state, action: PayloadAction<any>) => {
      state.allPrograms = action.payload;
    },
    setProductNamedLists: (state, action: PayloadAction<any>) => {
      state.productsNamedListEnums = action.payload;
    },
    setLocationNamedLists: (state, action: PayloadAction<any>) => {
      state.locationsNamedListEnums = action.payload;
    },
    setAggregatesEnumLists: (state, action: PayloadAction<AggregateOptions[]>) => {
      state.aggregaresEnumList = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginMember.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginMember.fulfilled, (state, action) => {
        const { token, version, build,uiVersion, uiBuild, member } = action.payload;
        sessionStorage.setItem('token', token);
        sessionStorage.setItem('version', version);
        sessionStorage.setItem('build', build);
        sessionStorage.setItem('uiVersion', uiVersion);
        sessionStorage.setItem('uiBuild', uiBuild);
        sessionStorage.setItem('username', member?.UserName || action?.meta?.arg?.username || '');

        state.loading = false;
        state.member = member ?? { UserName: action.meta.arg.username };
        state.isAuthenticated = true;
      })
      .addCase(loginMember.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Login failed';
      })
      .addCase(logoutMember.fulfilled, (state) => {
        state.member = null;
        state.isAuthenticated = false;
      })
  }
})

export const { setMember, clearMember, setSelectedProgram, setIsSideBarMinimized, setSelectedPromoFolder, setGeneratedSchema, setPursePolicies, setAllProgramsList, setTierPolicies, setRewardPolicies, setLocationNamedLists, setProductNamedLists, setAggregatesEnumLists } = authSlice.actions
export default authSlice.reducer
