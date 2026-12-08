import { AggregateOptions } from "../interfaces/QueryParamByNamedListName";

export interface MemberInfo{
  UserEmail: string;
  UserName: string;
  loyaltyId?: string;
  token?: string;

}

export interface LoginCredentials {
  username: string;
  password: string;
  captcha?: string;
}

  export interface AuthState {
    member: MemberInfo | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
    selectedProgram: string | null;
    isSideBarMinimized?: boolean;
    selectedPromoFolder: Folder | null;
    generatedSchema: null;
    pursePolicies: null;
    allPrograms: null;
    tierPolicies: null;
    rewardPolicies: null;
    productsNamedListEnums: null;
    locationsNamedListEnums: null;
    aggregaresEnumList: AggregateOptions[] | null;
  }

  export interface Folder {
    name: string;
    id: string;
  }
