import { LucideIcon } from 'lucide-react';
import React from 'react';

export type PolicyType = 'promo' | 'tier' | 'achievement' | 'adjustment' | 'reward' | 'partner-rules' | 'streak' | 'purse';
export type PolicyStatus = 'active' | 'inactive' | 'draft';
export type PolicyPriority = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type Step = 'policy' | 'template' | 'schedule' | 'rules' | 'review' | 'tier-group' | 'tier-levels' | 'select-tier' | 'bonus' | 'adjustment-config' | 'products' | 'locations' | 'segments';
export type TemplateFilter = 'points' | 'cashback' | 'discount' | 'custom' | 'default' | 'saved';
export type TemplateCategory = 'default' | 'saved' | 'custom' | 'all';
export type QuantityType = 'combo' | 'generic' | 'mix-match';

export interface PolicyTag {
  icon: React.ElementType;
  label: string;
  color: string;
}

export interface Policy {
  id: string;
  name: string;
  description: string;
  type: PolicyType;
  status: PolicyStatus;
  priority: PolicyPriority;
  effectiveFrom: string;
  expiringOn: string;
  created: string;
  lastUpdated: string;
  createdBy: string;
  updatedBy: string;
  clickable: boolean;
  parameters: Record<string, unknown>;
  rules: PolicyRule[];
}

export interface PolicyRule {
  id: string;
  name: string;
  description: string;
  condition: string;
  action: string;
  priority: PolicyPriority;
  isEnabled: boolean;
}

export interface ChatMessage {
  id: string;
  content: string;
  type: 'user' | 'bot';
  timestamp: Date;
  attachments?: string[];
  quickReplies?: string[];
}

export interface PolicyTemplate {
  id: string;
  type: PolicyType;
  name: string;
  description: string;
  parameters: Record<string, any>;
  rules: PolicyRule[];
}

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