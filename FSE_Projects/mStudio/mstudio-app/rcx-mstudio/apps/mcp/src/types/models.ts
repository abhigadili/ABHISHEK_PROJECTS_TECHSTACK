// TypeScript interfaces converted from Angular models

export interface LoginModel {
  username: string;
  password: string;
  token: string;
  locale: string;
}

export interface User {
  _id: string;
  login: string;
  divisionCheckEnabled: boolean;
  division?: {
    permissions: any;
  };
}

export interface Member {
  _id: string;
  loyaltyId?: string;
  altID?: string;
  program?: string;
  dob?: string;
  [key: string]: any;
}

export interface Program {
  _id: string;
  name: string;
  desc: string;
}

export interface Account {
  _id: string;
  activeMember: string;
  members: Array<{
    member: Member;
    program: Program;
  }>;
}

export interface MemberProgram {
  memberIds: string[][];
  programIds: string[];
  programName: string;
  programDesc: string;
  active?: boolean;
}

export interface LoyaltyInfo {
  _id: string;
  memberId: string;
  loyaltyId: string;
  name: string;
  primary: boolean;
  status: string;
}

export interface ServerInfo {
  MCP_PLATFORM?: string;
  CP_APP?: string;
  [key: string]: any;
}

export interface UserPermissions {
  [model: string]: {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
  };
}

export interface LimitSpec {
  scope: string;
  type: string;
  targetSet?: string;
  target?: string;
  limitType: string;
  value: number;
}

export interface UserLimit {
  limitSpec: LimitSpec;
}

export interface ActivityParams {
  loyaltyID?: string;
  date: string;
  type: string;
  ext?: any;
  [key: string]: any;
}

export interface StreakData {
  status: string;
  count: number;
  loyaltyId: string;
  updatedAt: string;
  createdAt: string;
  streakCode: string;
  actions: Array<{
    actType: string;
    actDate: string;
    eventId: string;
  }>;
}

export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  nextPage: number;
  previousPage: number;
  totalElements: number;
}

export interface StreakResponse {
  edges: StreakData[];
  pageInfo: PageInfo;
}

export interface FilterConfig {
  field: string;
  'filter-type': string;
  values: any[];
}

export interface UiConfig {
  [key: string]: any;
}

export interface CurrencyMap {
  [currencyCode: string]: string;
  DEFAULT: string;
}

export interface FileUploadParams {
  [key: string]: any;
}

export interface ReportTokenInfo {
  [key: string]: any;
}

export interface ReportItem {
  [key: string]: any;
}

export interface FastLinkParams {
  [key: string]: any;
}

export interface FastLinkResponse {
  [key: string]: any;
}
