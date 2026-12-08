import { ProgramFilter, PursePolicy } from './shared';

export interface AdjustmentHistory {
  _id: string;
  type: 'Adjustment' | 'Adjustment Coupon' | 'Adjustment Point';
  couponCode: string;
  date: string;
  value: number;
  status: string;
  user?: string;
  createdBy?: {
    login: string;
  };
  result: {
    log: Array<{
      action: string;
      result?: any;
      results?: Array<{
        name: string;
      }>;
    }>;
  };
  externalTxnId: string;
  memberId: string;
  program: string;
  description?: string;
  updatedAt: string;
}

export interface AdjustmentHistoryPermissions {
  activity?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  adjustmentHistoryBtn?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
}

export interface AdjustmentHistoryConfig {
  label?: string;
  columns?: Array<{
    field: string;
    header: string;
    type?: string;
    format?: string;
  }>;
  actions?: Array<{
    text: string;
    permissions?: any;
    ref?: string;
  }>;
}

export interface AdjustmentHistoryActionHandlers {
  applyProgramFilter: (filter: ProgramFilter) => void;
  populateAdjustmentHistory: () => void;
}

export interface AdjustmentType {
  name: string;
  value: string;
}

export interface HistoryLog {
  activityId: string;
  payload: string;
}

// Re-export shared types
export type { ProgramFilter, PursePolicy };