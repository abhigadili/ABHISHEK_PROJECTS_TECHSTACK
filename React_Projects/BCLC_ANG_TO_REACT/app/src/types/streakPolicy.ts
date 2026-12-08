import { Goal } from './goal';

export interface StreakPolicy {
  _id: string;
  name: string;
  description: string;
  timeLimit?: number;
  startedAt?: string;
  status: 'pending' | 'Active' | 'Complete' | 'Expired';
  goals: Goal[];
  goalCompleted: string;
  rewards?: any[];
  ext?: {
    rewards?: any[];
  };
}