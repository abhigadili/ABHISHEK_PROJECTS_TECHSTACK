import React from 'react';
import { Gift, Tag, ChevronDown, Plus, Trash2, X } from 'lucide-react';
import type { Reward, Offer } from './types';
import { useSelector } from 'react-redux';

interface RewardConfigProps {
  isRewardEnabled: boolean;
  isOfferEnabled: boolean;
  rewards: Reward[];
  offers: Offer[];
  onToggleReward: () => void;
  onToggleOffer: () => void;
  onAddReward: () => void;
  onRemoveReward: (index: number) => void;
  onUpdateReward: (index: number, field: keyof Reward, value: string) => void;
  onAddOffer: () => void;
  onRemoveOffer: (index: number) => void;
  onUpdateOffer: (index: number, field: keyof Offer, value: string) => void;
}

// Available reward options ($ value related)
// const availableRewards = [
//   { id: 'reward_10', label: '$10 off on purchase' },
//   { id: 'reward_25', label: '$25 off on purchase' },
//   { id: 'reward_50', label: '$50 off on purchase' },
//   { id: 'reward_100', label: '$100 off on purchase' },
//   { id: 'free_shipping', label: 'Free shipping ($15 value)' }
// ];

// // Available offer options (% value related)
// const availableOffers = [
//   { id: 'offer_10', label: '10% off on total purchase' },
//   { id: 'offer_20', label: '20% off on electronics' },
//   { id: 'offer_30', label: '30% off on apparel' },
//   { id: 'offer_40', label: '40% off on accessories' },
//   { id: 'offer_50', label: '50% off on selected items' }
// ];

export function RewardConfig({
  isRewardEnabled,
  isOfferEnabled,
  rewards,
  offers,
  onToggleReward,
  onToggleOffer,
  onAddReward,
  onRemoveReward,
  onUpdateReward,
  onAddOffer,
  onRemoveOffer,
  onUpdateOffer
}: RewardConfigProps) {
  const rewardPolicies = useSelector((state: any) => state.auth.rewardPolicies)?.filter((r: any) => r.intendedUse === 'Reward');
  const availableRewards = rewardPolicies ? rewardPolicies.map((p: any) => ({id: p.name, label: p.name})) : [];
  const offers_a = useSelector((state: any) => state.auth.rewardPolicies)?.filter((r: any) => r.intendedUse === 'Offer');
  const availableOffers = offers_a ? offers_a.map((p: any) => ({id: p.name, label: p.name})) : [];
  
  return (
    <div className="p-5 rounded-lg bg-purple-50">
      <h4 className="text-base font-medium text-purple-800 mb-4">Reward & Offer Configuration</h4>
      
      <div className="space-y-4">
        {/* Reward Type */}
        <div className={`rounded-lg border transition-all overflow-hidden ${
          isRewardEnabled
            ? 'border-primary bg-primary/5'
            : 'border-outline-variant'
        }`}>
          <button
            onClick={onToggleReward}
            className="flex w-full items-center gap-3 p-3 cursor-pointer"
          >
            <Gift className="h-5 w-5" />
            <span className="text-sm font-medium">Reward</span>
            <div className={`ml-auto h-4 w-8 rounded-full transition-colors ${
              isRewardEnabled ? 'bg-primary' : 'bg-surface-container-highest'
            }`}>
              <div className={`h-4 w-4 transform rounded-full bg-white transition-transform ${
                isRewardEnabled ? 'translate-x-4' : 'translate-x-0'
              }`} />
            </div>
          </button>
          
          {isRewardEnabled && (
            <div className="border-t border-outline-variant p-3 bg-white">
              <div className="space-y-3">
                {rewards.map((reward, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="flex items-center gap-2 w-full">
                      <div className="relative w-[80%]">
                        <Gift className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                        <select
                          value={reward.id}
                          onChange={(e) => onUpdateReward(index, 'id', e.target.value)}
                          className="w-full appearance-none rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
                        >
                          {availableRewards.map((option: any) => (
                            <option key={option.id} value={option.id}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
                      </div>
                      
                      <div className="relative w-[20%]">
                        <X className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                        <input
                          type="number"
                          value={reward.multiplier}
                          onChange={(e) => onUpdateReward(index, 'multiplier', e.target.value)}
                          className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                          placeholder="Multiplier"
                          min="1"
                        />
                      </div>
                    </div>

                    {rewards.length > 1 && (
                      <button
                        onClick={() => onRemoveReward(index)}
                        className="p-2 text-on-surface-variant hover:bg-surface-container-highest rounded-lg"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={onAddReward}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-highest transition-colors"
                >
                  <Plus className="h-5 w-5" />
                  <span className="text-sm font-medium">Add Another Reward</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Offer Type */}
        <div className={`rounded-lg border transition-all overflow-hidden ${
          isOfferEnabled
            ? 'border-primary bg-primary/5'
            : 'border-outline-variant'
        }`}>
          <button
            onClick={onToggleOffer}
            className="flex w-full items-center gap-3 p-3 cursor-pointer"
          >
            <Tag className="h-5 w-5" />
            <span className="text-sm font-medium">Offer</span>
            <div className={`ml-auto h-4 w-8 rounded-full transition-colors ${
              isOfferEnabled ? 'bg-primary' : 'bg-surface-container-highest'
            }`}>
              <div className={`h-4 w-4 transform rounded-full bg-white transition-transform ${
                isOfferEnabled ? 'translate-x-4' : 'translate-x-0'
              }`} />
            </div>
          </button>
          
          {isOfferEnabled && (
            <div className="border-t border-outline-variant p-3 bg-white">
              <div className="space-y-3">
                {offers.map((offer, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="flex items-center gap-2 w-full">
                      <div className="relative w-[80%]">
                        <Tag className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                        <select
                          value={offer.id}
                          onChange={(e) => onUpdateOffer(index, 'id', e.target.value)}
                          className="w-full appearance-none rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
                        >
                          {availableOffers.map((option: any) => (
                            <option key={option.id} value={option.id}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
                      </div>
                      
                      <div className="relative w-[20%]">
                        <X className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                        <input
                          type="number"
                          value={offer.discount}
                          onChange={(e) => onUpdateOffer(index, 'discount', e.target.value)}
                          className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                          placeholder="Multiplier"
                          min="1"
                          max="100"
                        />
                      </div>
                    </div>

                    {offers.length > 1 && (
                      <button
                        onClick={() => onRemoveOffer(index)}
                        className="p-2 text-on-surface-variant hover:bg-surface-container-highest rounded-lg"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={onAddOffer}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-highest transition-colors"
                >
                  <Plus className="h-5 w-5" />
                  <span className="text-sm font-medium">Add Another Offer</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}