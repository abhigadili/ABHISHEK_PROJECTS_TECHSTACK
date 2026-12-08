// Shared types used across multiple components

export interface ProgramFilter {
  programName: string;
  programIds: string[];
  memberIds: string[][];
  active: boolean;
  currentPage: string;
}

export interface PursePolicy {
  _id: string;
  name: string;
  program: string;
  ext?: {
    disableAdjs?: boolean;
    [key: string]: any;
  };
  [key: string]: any;
}


export interface MemberData {
  _id: string;
  loyaltyID?: string;
  altID?: string;
  firstName?: string;
  lastName?: string;
  status?: string;
  canPreview?: boolean;
  primaryTier?: {
    level: {
      name: string;
      [key: string]: any;
    };
    requalsOn?: string;
    [key: string]: any;
  };
  tiers?: Array<{
    level: {
      name: string;
      [key: string]: any;
    };
    primary?: boolean;
    requalsOn?: string;
    [key: string]: any;
  }>;
  purses?: PurseData[];
  ext?: {
    dblPtAdjDate?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface PurseData {
  _id: string;
  name: string;
  balance: number;
  availBalance: number;
  pendingBalance: number;
  dollarValue: number;
  member?: string;
  policyId?: {
    _id: string;
    name?: string;
    reverseSign?: boolean;
    ptMultiplier?: number;
    ext?: {
      hideInMCP?: boolean;
      sortOrderInMCP?: number;
      ptsCurrCode?: string;
      [key: string]: any;
    };
    [key: string]: any;
  };
  lockedPoints?: Array<{
    points: number;
    lockedTillDate: string;
    [key: string]: any;
  }>;
  [key: string]: any;
}
