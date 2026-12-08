import React from 'react';
import { FileText, DollarSign, Package, Trophy, Gift, Hash, Tag, Plus, AlertCircle } from 'lucide-react';
import type { Reward, Offer, VirtualCurrency, Extension } from './types';
import { useSelector } from 'react-redux';

interface PolicyPreviewProps {
  template: {
    id: string;
    title: string;
  };
  policyName: string;
  policyDescription: string;
  thresholdType: 'spend' | 'quantity' | 'none';
  quantityType: 'mix-match' | 'combo' | 'generic';
  minSpend: string;
  minQuantity: string;
  secondaryQuantity?: string;
  tertiaryQuantity?: string;
  showTertiaryByDefault?: boolean;
  isRewardEnabled: boolean;
  isOfferEnabled: boolean;
  rewards: Reward[];
  offers: Offer[];
  isVirtualCurrencyEnabled: boolean;
  virtualCurrencies: VirtualCurrency[];
  isExtensionEnabled: boolean;
  extensions: Extension[];
  onPolicyNameChange: (name: string) => void;
  onPolicyDescriptionChange: (description: string) => void;
}

// Available reward options ($ value related)
const availableRewards = [
  { id: 'reward_10', label: '$10 off on purchase' },
  { id: 'reward_25', label: '$25 off on purchase' },
  { id: 'reward_50', label: '$50 off on purchase' },
  { id: 'reward_100', label: '$100 off on purchase' },
  { id: 'free_shipping', label: 'Free shipping ($15 value)' }
];

// Available offer options (% value related)
const availableOffers = [
  { id: 'offer_10', label: '10% off on total purchase' },
  { id: 'offer_20', label: '20% off on electronics' },
  { id: 'offer_30', label: '30% off on apparel' },
  { id: 'offer_40', label: '40% off on accessories' },
  { id: 'offer_50', label: '50% off on selected items' }
];

// Available purse options
const availablePurses = [
  { id: 'points', label: 'Points' },
  { id: 'cashback', label: 'Cashback' },
  { id: 'credits', label: 'Credits' },
  { id: 'tokens', label: 'Tokens' }
];

// Available extension options
const availableExtensions = [
  { id: 'bonus-points', label: 'Bonus Points', description: 'Additional points on top of base points', format: 'points' },
  { id: 'cashback', label: 'Cashback', description: 'Percentage of purchase amount returned as cashback', format: 'currency' },
  { id: 'tier-bonus', label: 'Tier Bonus', description: 'Additional benefits based on member tier', format: 'percentage' },
  { id: 'reward-bonus', label: 'Reward Bonus', description: 'Extra rewards or discounts', format: 'percentage' }
];

const calculateExtensionValue = (type: string): string => {
  switch (type) {
    case 'bonus-points':
      return '500 points';
    case 'cashback':
      return '$25.00';
    case 'tier-bonus':
      return '15%';
    case 'reward-bonus':
      return '20%';
    default:
      return '';
  }
};

export function PolicyPreview({
  template,
  policyName,
  policyDescription,
  thresholdType,
  quantityType,
  minSpend,
  minQuantity,
  secondaryQuantity = '1',
  tertiaryQuantity = '1',
  showTertiaryByDefault = false,
  isRewardEnabled,
  isOfferEnabled,
  rewards,
  offers,
  isVirtualCurrencyEnabled,
  virtualCurrencies,
  isExtensionEnabled,
  extensions,
  onPolicyNameChange,
  onPolicyDescriptionChange
}: PolicyPreviewProps) {

  const purses = useSelector((state: any) => state.auth.pursePolicies);
  const availablePurses = purses ? purses.map((p: any) => ({ id: p.name, label: p.name })) : [];
  const rewardPolicies = useSelector((state: any) => state.auth.rewardPolicies)?.filter((r: any) => r.intendedUse === 'Reward');
  const availableRewards = rewardPolicies ? rewardPolicies.map((p: any) => ({ id: p.name, label: p.name })) : [];
  const offers_a = useSelector((state: any) => state.auth.rewardPolicies)?.filter((r: any) => r.intendedUse === 'Offer');
  const availableOffers = offers_a ? offers_a.map((p: any) => ({ id: p.name, label: p.name })) : [];

  return (
    <div>
      <h3 className="mb-6 text-lg font-medium text-on-surface">Promo Preview</h3>
      
      {/* Main Promotion Card */}
      <div className="rounded-xl bg-primary p-6 text-on-primary mb-6">
        <h4 className="mb-4 text-lg font-medium">{policyName || template.title}</h4>
        
        {/* Configuration Details */}
        <div className="mb-4 p-3 bg-primary-dark/10 rounded-lg">
          <h5 className="text-sm font-medium text-on-primary/80 mb-2 flex items-center gap-2">
            <Package className="h-5 w-5" />
            Configuration
          </h5>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Tag className="h-5 w-5" />
              <span>Purchase Type: {thresholdType === 'spend' ? 'Spend Based' : 'Quantity Based'}</span>
            </div>
            {thresholdType === 'quantity' && (
              <div className="flex items-center gap-2">
                <Hash className="h-5 w-5" />
                <span>Selection Type: {quantityType === 'mix-match' ? 'Mix & Match' : quantityType === 'combo' ? 'Combo' : 'Generic'}</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Requirements Section */}
        {thresholdType !== 'none' && (
          <div className="mb-4 p-3 bg-primary-dark/10 rounded-lg">
            <h5 className="text-sm font-medium text-on-primary/80 mb-2 flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Requirements
            </h5>
            <div className="space-y-2">
              {thresholdType === 'spend' ? (
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  <span>Minimum Spend: ${minSpend || '0'}</span>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    <span>Primary Products: {minQuantity || '0'}</span>
                  </div>

                  {(quantityType === 'combo' || quantityType === 'generic') && secondaryQuantity && (
                    <div className="flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      <span>Secondary Products: {secondaryQuantity}</span>
                    </div>
                  )}

                  {showTertiaryByDefault && tertiaryQuantity && (
                    <div className="flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      <span>Tertiary Products: {tertiaryQuantity}</span>
                    </div>
                  )}

                  {quantityType === 'mix-match' && (
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-primary-dark/20">
                      <Hash className="h-5 w-5" />
                      <span>Total Required: {minQuantity || '0'}</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* Rewards Section */}
        {(isRewardEnabled || isOfferEnabled) && (
          <div className="mb-4 p-3 bg-primary-dark/10 rounded-lg">
            <h5 className="text-sm font-medium text-on-primary/80 mb-2 flex items-center gap-2">
              <Gift className="h-5 w-5" />
              Rewards
            </h5>
            <div className="space-y-2">
              {isRewardEnabled && rewards.map((reward, index) => (
                <div key={`reward-${index}`} className="flex items-center gap-2">
                  <Gift className="h-5 w-5" />
                  <span>
                    Get {availableRewards.find((r: any) => r.id === reward.id)?.label}
                    {reward.multiplier !== '1' && ` (${reward.multiplier}x)`}
                  </span>
                </div>
              ))}

              {isOfferEnabled && offers.map((offer, index) => (
                <div key={`offer-${index}`} className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  <span>
                    {availableOffers.find((o: any) => o.id === offer.id)?.label}
                    {offer.discount !== '1' && ` (${offer.discount}%)`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Virtual Currency Section */}
        {isVirtualCurrencyEnabled && virtualCurrencies.length > 0 && (
          <div className="mb-4 p-3 bg-primary-dark/10 rounded-lg">
            <h5 className="text-sm font-medium text-on-primary/80 mb-2 flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Points & Rewards
            </h5>
            <div className="space-y-2">
              {virtualCurrencies.map((currency, index) => (
                <div key={`currency-${index}`} className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  <span>
                    {currency.activeInput === 'value' 
                      ? `Earn ${currency.value} ${availablePurses.find((p: any) => p.id === currency.id)?.label}`
                      : `${currency.multiplier}x ${availablePurses.find((p: any) => p.id === currency.id)?.label} Multiplier`
                    }
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Extensions Section */}
        {isExtensionEnabled && extensions.length > 0 && (
          <div className="p-3 bg-primary-dark/10 rounded-lg">
            <h5 className="text-sm font-medium text-on-primary/80 mb-2 flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Additional Benefits
            </h5>
            <div className="space-y-2">
              {extensions.map((extension, index) => {
                const extType = availableExtensions.find(ext => ext.id === extension.type);
                return (
                  <div key={`extension-${index}`} className="flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    <span>
                      {extType?.label}
                      <span className="text-on-primary/80">
                        {` (${calculateExtensionValue(extension.type)})`}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Policy Details Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-on-surface">Policy Details</h3>
        
        {/* Policy Name */}
        <div>
          <label className="block text-sm font-medium text-on-surface mb-2">
            Policy Name
          </label>
          <div className="relative">
            <FileText className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
            <input
              type="text"
              value={policyName}
              onChange={(e) => onPolicyNameChange(e.target.value)}
              className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
              placeholder="Enter policy name"
            />
          </div>
        </div>

        {/* Policy Description */}
        <div>
          <label className="block text-sm font-medium text-on-surface mb-2">
            Description
          </label>
          <textarea
            value={policyDescription}
            onChange={(e) => onPolicyDescriptionChange(e.target.value)}
            className="w-full rounded-lg border border-outline-variant bg-white p-4 focus:border-primary focus:ring-2 focus:ring-primary/20 min-h-[100px]"
            placeholder="Enter policy description"
          />
        </div>
      </div>
    </div>
  );
}