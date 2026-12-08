import React from 'react';
import { ThresholdConfig } from './ThresholdConfig';
import { RewardConfig } from './RewardConfig';
import { PurseConfig } from './PurseConfig';
import { AdvancedOptions } from './AdvancedOptions';
import type { ConfigurationPanelProps } from './types';

export function ConfigurationPanel({
  template,
  configState,
  advancedState,
  onConfigChange,
  onAdvancedChange
}: ConfigurationPanelProps) {
  const handleToggleReward = () => {
    const newIsEnabled = !configState.isRewardEnabled;
    onConfigChange({ 
      isRewardEnabled: newIsEnabled,
      rewards: newIsEnabled ? [{ id: 'reward_10', multiplier: '1' }] : []
    });
  };

  const handleToggleOffer = () => {
    const newIsEnabled = !configState.isOfferEnabled;
    onConfigChange({ 
      isOfferEnabled: newIsEnabled,
      offers: newIsEnabled ? [{ id: 'offer_10', discount: '1' }] : []
    });
  };

  return (
    <div className="w-3/5 overflow-y-auto p-6 max-h-[calc(100vh-72px)]">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-on-surface">Configuration</h3>
      </div>

      <div className="space-y-6">
        <ThresholdConfig
          type={template.id === 'spend-more' ? 'spend' : template.id === 'first-purchase' ? 'buy' : template.id === 'enrollment-bonus' ? 'enrollment' : 'custom'}
          thresholdType={configState.thresholdType}
          quantityType={configState.quantityType}
          minSpend={configState.minSpend}
          minQuantity={configState.minQuantity}
          onThresholdTypeChange={(type) => onConfigChange({ thresholdType: type })}
          onQuantityTypeChange={(type) => onConfigChange({ quantityType: type })}
          onMinSpendChange={(value) => onConfigChange({ minSpend: value })}
          onMinQuantityChange={(value) => onConfigChange({ minQuantity: value })}
        />

        <RewardConfig
          isRewardEnabled={configState.isRewardEnabled}
          isOfferEnabled={configState.isOfferEnabled}
          rewards={configState.rewards}
          offers={configState.offers}
          onToggleReward={handleToggleReward}
          onToggleOffer={handleToggleOffer}
          onAddReward={() => onConfigChange({ 
            rewards: [...configState.rewards, { id: 'reward_10', multiplier: '1' }] 
          })}
          onRemoveReward={(index) => onConfigChange({
            rewards: configState.rewards.filter((_, i) => i !== index)
          })}
          onUpdateReward={(index, field, value) => onConfigChange({
            rewards: configState.rewards.map((reward, i) => 
              i === index ? { ...reward, [field]: value } : reward
            )
          })}
          onAddOffer={() => onConfigChange({
            offers: [...configState.offers, { id: 'offer_10', discount: '1' }]
          })}
          onRemoveOffer={(index) => onConfigChange({
            offers: configState.offers.filter((_, i) => i !== index)
          })}
          onUpdateOffer={(index, field, value) => onConfigChange({
            offers: configState.offers.map((offer, i) => 
              i === index ? { ...offer, [field]: value } : offer
            )
          })}
        />

        <PurseConfig
          isVirtualCurrencyEnabled={configState.isVirtualCurrencyEnabled}
          virtualCurrencies={configState.virtualCurrencies}
          onToggleVirtualCurrency={() => onConfigChange({ isVirtualCurrencyEnabled: !configState.isVirtualCurrencyEnabled })}
          onAddVirtualCurrency={() => onConfigChange({
            virtualCurrencies: [...configState.virtualCurrencies, { 
              id: 'points', 
              value: '100', 
              multiplier: '1', 
              activeInput: 'value',
              type: 'value'
            }]
          })}
          onRemoveVirtualCurrency={(index) => onConfigChange({
            virtualCurrencies: configState.virtualCurrencies.filter((_, i) => i !== index)
          })}
          onUpdateVirtualCurrency={(index, field, value) => onConfigChange({
            virtualCurrencies: configState.virtualCurrencies.map((currency, i) => 
              i === index ? { ...currency, [field]: value } : currency
            )
          })}
          onToggleVirtualCurrencyInputType={(index) => onConfigChange({
            virtualCurrencies: configState.virtualCurrencies.map((currency, i) => 
              i === index ? { 
                ...currency, 
                activeInput: currency.activeInput === 'value' ? 'multiplier' : 'value' 
              } : currency
            )
          })}
        />

        <AdvancedOptions
          isExpanded={advancedState.isExpanded}
          canPreview={advancedState.canPreview}
          addResultToLog={advancedState.addResultToLog}
          folderGateRule={advancedState.folderGateRule}
          divisions={advancedState.divisions}
          maxActivityAge={advancedState.maxActivityAge}
          priority={advancedState.priority}
          onToggleExpand={() => onAdvancedChange({ isExpanded: !advancedState.isExpanded })}
          onCanPreviewChange={(value) => onAdvancedChange({ canPreview: value })}
          onAddResultToLogChange={(value) => onAdvancedChange({ addResultToLog: value })}
          onFolderGateRuleChange={(value) => onAdvancedChange({ folderGateRule: value })}
          onDivisionsChange={(value) => onAdvancedChange({ divisions: value })}
          onMaxActivityAgeChange={(value) => onAdvancedChange({ maxActivityAge: value })}
          onPriorityChange={(value) => onAdvancedChange({ priority: value })}
        />
      </div>
    </div>
  );
}