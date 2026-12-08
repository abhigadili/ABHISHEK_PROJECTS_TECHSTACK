import type { LucideIcon } from 'lucide-react';

export interface Policy {
  id: string;
  name: string;
  description: string;
  type: 'promo' | 'reward' | 'tier' | 'achievement' | 'adjustment' | 'partner-rules' | 'streak' | 'purse' | 'aggregate';
  status: 'active' | 'inactive' | 'draft';
  template: Template;
  schedule: ScheduleConfig;
  products: string[];
  locations: string[];
  segments: SegmentConfig;
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  category: 'default' | 'saved' | 'custom';
  defaultValues: {
    minSpend: number;
    points: number;
    policyName?: string;
    policyDescription?: string;
  };
  usageCount?: number;
}

export interface ScheduleConfig {
  timezone: string;
  startDate: string;
  endDate: string;
  coolOffPeriod: number; // in minutes
  weeklySchedule: WeeklySchedule;
  limits: ScheduleLimits;
}

export interface WeeklySchedule {
  monday: DaySchedule;
  tuesday: DaySchedule;
  wednesday: DaySchedule;
  thursday: DaySchedule;
  friday: DaySchedule;
  saturday: DaySchedule;
  sunday: DaySchedule;
}

export interface DaySchedule {
  enabled: boolean;
  startTime: string;
  endTime: string;
}

export interface ScheduleLimits {
  perDayLimit: number;
  perWeekLimit: number;
  perOfferLimit: number;
  totalRedemptions: number;
  budgetCap: number;
}

export interface SegmentConfig {
  memberStatus: MemberStatus[];
  tierLevels: TierLevel[];
  segments: Segment[];
  mandatorySegments: Segment[];
  controlGroups: Segment[];
}

export interface MemberStatus {
  id: string;
  name: string;
  icon: LucideIcon;
  color: string;
  selected: boolean;
}

export interface TierLevel {
  id: string;
  name: string;
  icon: LucideIcon;
  color: string;
  selected: boolean;
}

export interface Segment {
  id: string;
  name: string;
  description: string;
  count: number;
  selected: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  lastUpdated: string;
  itemCount: number;
  selected: boolean;
}

export interface Location {
  id: string;
  name: string;
  description: string;
  count: number;
  selected: boolean;
}

export interface PolicyType {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  disabled: boolean;
  tags: string[];
}

export interface ThresholdConfig {
  type: 'spend' | 'quantity' | 'none';
  value: number;
  quantityType?: 'mix-match' | 'combo' | 'generic';
}

export interface RewardConfig {
  rewards: Reward[];
  virtualCurrencies: VirtualCurrency[];
}

export interface Reward {
  id: string;
  type: 'discount' | 'free-shipping';
  value: string;
  multiplier: number;
}

export interface VirtualCurrency {
  id: string;
  purse: 'points' | 'cashback' | 'credits' | 'tokens';
  value: number;
  multiplier: number;
}

export interface AdvancedOptions {
  canPreview: boolean;
  addResultToLog: boolean;
  divisions: string;
  maxActivityAge: number;
  priority: number;
}
