import type { LucideIcon } from 'lucide-react';

export type AdjustmentType = 'virtual-currency' | 'reward' | 'tier' | 'aggregates' | 'offer';
export type AdjustmentSource = 'general' | 'mcp' | 'nifi' | 'api' | 'webhook' | 'batch';

export type TemplateFilter = 'all' | 'default' | 'saved' | 'custom' | 'points' | 'cashback' | 'discount';

export type TemplateCategory = 'default' | 'saved' | 'custom';

export type Step = 'policy' | 'template' | 'schedule' | 'rules' | 'review' | 'tier-group' | 'tier-levels' | 'select-tier' | 'bonus' | 'adjustment-config' | 'products' | 'locations' | 'segments';

export interface Template {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  usageCount: number;
  tags: string[];
  category: TemplateCategory;
  defaultValues: {
    minSpend: number;
    points: number;
    policyName?: string;
    policyDescription?: string;
    secondaryQuantity?: number;
    tertiaryQuantity?: number;
    showTertiaryByDefault?: boolean;
  };
}

export type PolicyType = 'promo' | 'reward' | 'tier' | 'achievement' | 'adjustment' | 'partner-rules' | 'streak' | 'purse';

export type PolicyTag = 'active' | 'draft' | 'archived' | 'scheduled';

export interface Policy {
  id: string;
  name: string;
  description: string;
  type: PolicyType;
  status: PolicyTag;
  startDate: string;
  endDate: string;
  template: Template;
}

export interface TierLevel {
  id: string;
  name: string;
  level: number;
  threshold: number;
  benefits: string[];
  color: string;
}

export interface TierGroup {
  id: string;
  name: string;
  description: string;
  isPrimary: boolean;
  tiers: TierLevel[];
}