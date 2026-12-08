import { ProgramFilter, PursePolicy } from './shared';

export interface Aggregate {
  [key: string]: any;
  day?: string;
  week?: string;
  month?: string;
  quarter?: string;
  halfYear?: string;
  year?: string;
  value?: number;
  count?: number;
  sum?: number;
  avg?: number;
  min?: number;
  max?: number;
}

export interface AggregatesPermissions {
  activity?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
  aggregatesBtn?: {
    create?: boolean;
    read?: boolean;
    update?: boolean;
    delete?: boolean;
  };
}

export interface AggregatesConfig {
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

export interface AggregateActionHandlers {
  showAggColumn: (field: string) => boolean;
  populateAggregates: () => void;
}

export interface AggregatePolicy {
  name: string;
  aggregateTypes: string[];
  group?: string;
}

// Re-export shared types
export type { ProgramFilter, PursePolicy };
