import { useState } from 'react';
import { ConfigurationPanel } from './drawer/ConfigurationPanel';
import { PolicyPreview } from './drawer/PolicyPreview';
import type { Template } from '../../types/types';
import type { ConfigurationState, AdvancedOptionsState } from './drawer/types';

interface TemplateConfigurationProps {
  template: Template;
  policyName: string;
  policyDescription: string;
  onPolicyNameChange: (name: string) => void;
  onPolicyDescriptionChange: (description: string) => void;
  onUseTemplate: () => void;
  onThresholdTypeChange: (type: 'spend' | 'quantity' | 'none') => void;
  onQuantityTypeChange: (type: 'mix-match' | 'combo' | 'generic') => void;
  initialThresholdType?: 'spend' | 'quantity' | 'none';
  initialQuantityType?: 'mix-match' | 'combo' | 'generic';
}

export function TemplateConfiguration({
  template,
  policyName,
  policyDescription,
  onPolicyNameChange,
  onPolicyDescriptionChange,
  onUseTemplate,
  onThresholdTypeChange,
  onQuantityTypeChange,
  initialThresholdType = 'spend',
  initialQuantityType = 'mix-match'
}: TemplateConfigurationProps) {
  // Configuration state
  const [configState, setConfigState] = useState<ConfigurationState>({
    thresholdType: initialThresholdType,
    quantityType: initialQuantityType,
    minSpend: template.defaultValues.minSpend.toString(),
    minQuantity: '1',
    isRewardEnabled: false,
    isOfferEnabled: false,
    isVirtualCurrencyEnabled: true,
    rewards: [],
    offers: [],
    virtualCurrencies: [
      { 
        id: 'points', 
        value: template.defaultValues.points.toString(), 
        multiplier: '1', 
        activeInput: 'value' 
      }
    ],
    isAggregatesEnabled: false,
    selectedAggregates: [],
    configMode: 'threshold',
    adjustmentType: 'mcp'
  });

  // Advanced options state
  const [advancedState, setAdvancedState] = useState<AdvancedOptionsState>({
    isExpanded: false,
    canPreview: false,
    addResultToLog: false,
    folderGateRule: false,
    divisions: 'All',
    maxActivityAge: '30',
    priority: '1',
    // selectedSegments: []
  });

  const handleConfigChange = (updates: Partial<ConfigurationState>) => {
    setConfigState(prev => {
      const newState = { ...prev, ...updates };
      
      // Notify parent of threshold/quantity type changes
      if (updates.thresholdType) {
        onThresholdTypeChange(updates.thresholdType);
      }
      if (updates.quantityType) {
        onQuantityTypeChange(updates.quantityType);
      }
      
      return newState;
    });
  };

  const handleAdvancedChange = (updates: Partial<AdvancedOptionsState>) => {
    setAdvancedState(prev => ({ ...prev, ...updates }));
  };

  return (
    <div className="mt-8">
      <div className="flex gap-8">
        <div className="flex-1">
          <ConfigurationPanel
            template={template}
            configState={configState}
            advancedState={advancedState}
            onConfigChange={handleConfigChange}
            onAdvancedChange={handleAdvancedChange}
          />
        </div>

        <div className="w-[400px] shrink-0">
          <PolicyPreview
            template={template}
            policyName={policyName}
            policyDescription={policyDescription}
            thresholdType={configState.thresholdType}
            minSpend={configState.minSpend}
            minQuantity={configState.minQuantity}
            isRewardEnabled={configState.isRewardEnabled}
            isOfferEnabled={configState.isOfferEnabled}
            rewards={configState.rewards}
            offers={configState.offers}
            isVirtualCurrencyEnabled={configState.isVirtualCurrencyEnabled}
            virtualCurrencies={configState.virtualCurrencies}
            onPolicyNameChange={onPolicyNameChange}
            onPolicyDescriptionChange={onPolicyDescriptionChange}
          />
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={onUseTemplate}
          className="flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary/90 transition-colors"
        >
          <span>Continue</span>
        </button>
      </div>
    </div>
  );
}