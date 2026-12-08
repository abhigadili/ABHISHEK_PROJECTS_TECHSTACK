import { MemberData, PurseData } from './shared';

export interface AccountSummaryData {
  memberPurses: PurseData[];
  notes: NoteData[];
  linkedMember: LinkedMemberData[];
  linkedValues: Record<string, PurseData>;
  nonLinkedValues: Record<string, PurseData>;
  memberIsLinked: boolean;
  showLinkedMember: boolean;
}

export interface AccountSummaryPermissions {
  memberMerge?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  member?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  activity?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  memberUnmerge?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  notes?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  mcpMemberStatus?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  unlinkMember?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  account?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  mcpLinkMember?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  mcpUnlinkMember?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  mcpEditMember?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  mcpNotes?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
}

export interface AccountSummaryConfig {
  label?: string;
  tierLevelNamesForNever?: string[];
  disablePreview?: boolean;
  showLinkButton?: boolean;
  showUnlinkButton?: boolean;
  showUnmergeButton?: boolean;
  hardCodeStatus?: string;
  'activity-template'?: any;
  activityPayload?: any;
  statusUpdateBtn?: {
    extTxnPrefix?: string;
    showBtn?: boolean;
    permissions?: any;
  };
  canPreviewBtn?: {
    showBtn?: boolean;
    permissions?: any;
  };
  [key: string]: any;
}

export interface AccountSummaryActionHandlers {
  changeToggle: (showLinked: boolean, pursesToShow: string[]) => void;
  getFormattedValue: (purse: PurseData, value: number, field: string) => string;
  unlinkMember: (row: LinkedMemberData) => Promise<void>;
}

// Re-export shared types
export type { MemberData, PurseData };

export interface NoteData {
  _id: string;
  note: string;
  memberId: string;
  createdBy?: {
    email?: string;
    login?: string;
    [key: string]: any;
  };
  updatedAt: string;
  [key: string]: any;
}

export interface LinkedMemberData {
  memberId: string;
  program: string;
  firstName: string;
  lastName: string;
  loyaltyId: string;
}
