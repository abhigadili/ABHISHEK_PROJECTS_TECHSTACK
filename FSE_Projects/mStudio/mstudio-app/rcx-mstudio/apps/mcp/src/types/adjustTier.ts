import { ProgramFilter, MemberData } from './shared';

export interface AdjustTierData {
  [key: string]: any;
  level?: {
    level: {
      name: string;
      [key: string]: any;
    };
    program: string;
  };
  note?: string;
  lockDate?: string;
}

export interface AdjustTierPermissions {
  activity?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  adjustTier?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
}

export interface AdjustTierConfig {
  label?: string;
  form?: Array<{
    field: string;
    label: string;
    'input-type': 'dropdown' | 'text' | 'textarea' | 'date';
    model?: 'tierpolicies' | 'enums';
    query?: any;
    queryOptions?: any;
    displayField?: string;
    defaultValue?: any;
    setFAD?: boolean;
    required?: boolean;
    rows?: number;
  }>;
  'append-to-activity'?: Array<{
    field: string;
    fetchKey: string;
  }>;
  disableSavingNote?: boolean;
}

export interface AdjustTierActionHandlers {
  adjustTiers: () => void;
  closeSideNav: () => void;
}

export interface TierPolicy {
  program: string;
  levels: Array<{
    name: string;
    [key: string]: any;
  }>;
}

export interface TierOption {
  level: {
    name: string;
    [key: string]: any;
  };
  program: string;
}

export interface EnumOption {
  name: string;
  value: string;
  [key: string]: any;
}

// Re-export shared types
export type { ProgramFilter, MemberData };

export interface ActivityTemplate {
  type: string;
  [key: string]: any;
}

export interface ActivityParams {
  loyaltyID?: string;
  memberID?: string;
  externalTxnId: string;
  date: string;
  [key: string]: any;
}

export interface NoteParams {
  note: string;
  memberId: string;
}
