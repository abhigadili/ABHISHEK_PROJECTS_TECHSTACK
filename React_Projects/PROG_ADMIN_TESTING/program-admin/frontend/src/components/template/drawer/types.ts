import type { Template } from '../../../types/types';

export type ConfigMode = 'threshold' | 'adjustments';
export type AdjustmentType = 'mcp' | 'nifi' | 'partner';

export interface VirtualCurrency {
  id: string;
  value: string;
  multiplier: string;
  activeInput: 'value' | 'multiplier';
  type?: 'value' | 'aggregate';
}

export interface Reward {
  id: string;
  multiplier: string;
}

export interface Offer {
  id: string;
  discount: string;
}

export interface ConfigurationState {
  thresholdType: 'spend' | 'quantity' | 'none';
  quantityType: 'mix-match' | 'combo' | 'generic';
  minSpend: string;
  minQuantity: string;
  isRewardEnabled: boolean;
  isOfferEnabled: boolean;
  isVirtualCurrencyEnabled: boolean;
  rewards: Reward[];
  offers: Offer[];
  virtualCurrencies: VirtualCurrency[];
  configMode: ConfigMode;
  adjustmentType: AdjustmentType;
  partnerCode?: string;
  isAggregatesEnabled?: boolean;
  selectedAggregates?: []
}

export interface AdvancedOptionsState {
  isExpanded: boolean;
  canPreview: boolean;
  addResultToLog: boolean;
  folderGateRule: boolean;
  divisions: string;
  maxActivityAge: string;
  priority: string;
}

export interface ConfigurationPanelProps {
  template: Template;
  configState: ConfigurationState;
  advancedState: AdvancedOptionsState;
  onConfigChange: (updates: Partial<ConfigurationState>) => void;
  onAdvancedChange: (updates: Partial<AdvancedOptionsState>) => void;
}
export interface Extension {
  id: string;
  type: 'bonus-points' | 'cashback' | 'tier-bonus' | 'reward-bonus';
  value: string;
  description: string;
}