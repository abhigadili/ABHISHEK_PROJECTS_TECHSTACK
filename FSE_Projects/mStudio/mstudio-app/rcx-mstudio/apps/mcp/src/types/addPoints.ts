import { ProgramFilter, PursePolicy } from './shared';

export interface AddPointsData {
  [key: string]: any;
  purse?: {
    _id: string;
    name: string;
    program: string;
    [key: string]: any;
  };
  value?: number | string;
  pointsServiceNote?: string;
  date?: string | Date;
}

export interface AddPointsPermissions {
  activity?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  addPoints?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
}

export interface AddPointsConfig {
  label?: string;
  form?: Array<{
    field: string;
    label: string;
    'input-type': 'dropdown' | 'text' | 'textarea' | 'date' | 'autocomplete' | 'multicolumn-autocomplete';
    model?: 'purses' | 'enums' | 'locations';
    query?: any;
    queryOptions?: any;
    queryKeys?: string[];
    queryValues?: string[];
    queryField?: string;
    displayField?: string;
    defaultValue?: any;
    defaultToFirstVal?: boolean;
    defaultFirstOption?: {
      field: string;
      value: any;
    };
    required?: boolean;
    rows?: number;
    type?: 'text' | 'number' | 'date' | 'datetime';
    maxLength?: number;
    min?: number;
    max?: number;
    maxDecDigits?: number;
    initLimit?: number;
    createIfNotExists?: boolean;
    optionTableColumns?: string[];
  }>;
  'append-to-activity'?: Array<{
    field: string;
    fetchKey: string;
  }>;
  disableSavingNote?: boolean;
  allowNegativePoints?: boolean;
  'confirm-dialog'?: {
    hide?: boolean;
    header?: string;
    message?: string;
    viewType?: string;
    replaceMessage?: Record<string, string>;
  };
}

export interface AddPointsActionHandlers {
  addPoints: () => void;
  closeSideNav: () => void;
}

export interface AdjustPoints {
  couponCode: string;
  currencyCode: string;
  date: string;
  lineItems: any;
  memberID: string;
  org: string;
  srcChannelID: string;
  srcChannelType: string;
  tenderItems: any;
  type: string;
  value: number;
  externalTxnId: string;
  _id: string;
}

// Re-export shared types
export type { ProgramFilter, PursePolicy };
