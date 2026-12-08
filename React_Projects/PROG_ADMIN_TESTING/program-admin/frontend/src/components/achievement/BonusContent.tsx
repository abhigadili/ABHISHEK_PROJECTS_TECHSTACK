import React, { useState } from 'react';
import { Award, AlertCircle, Trophy, DollarSign, Percent, Gift, Tag, Plus, Trash2, X } from 'lucide-react';
import { useSelector } from 'react-redux';

interface BonusContentProps {
  onSave: () => void;
  selectedTier?: {
    id: string;
    name: string;
    level: number;
    threshold: number;
    color: string;
  };
}

interface Reward {
  id: string;
  multiplier: string;
}

interface Offer {
  id: string;
  discount: string;
}

interface VirtualCurrency {
  id: string;
  value: string;
  multiplier: string;
  activeInput: 'value' | 'multiplier';
}

// const availableRewards = [
//   { id: 'reward_10', label: '$10 off on purchase' },
//   { id: 'reward_25', label: '$25 off on purchase' },
//   { id: 'reward_50', label: '$50 off on purchase' },
//   { id: 'reward_100', label: '$100 off on purchase' },
//   { id: 'free_shipping', label: 'Free shipping ($15 value)' }
// ];

// const availableOffers = [
//   { id: 'offer_10', label: '10% off on total purchase' },
//   { id: 'offer_20', label: '20% off on electronics' },
//   { id: 'offer_30', label: '30% off on apparel' },
//   { id: 'offer_40', label: '40% off on accessories' },
//   { id: 'offer_50', label: '50% off on selected items' }
// ];

// const availablePurses = [
//   { id: 'points', label: 'Points' },
//   { id: 'cashback', label: 'Cashback' },
//   { id: 'credits', label: 'Credits' },
//   { id: 'tokens', label: 'Tokens' }
// ];

// const availablePurses = useSelector((state: any) => state.auth.pursePolicies).map((p: any) => ({id: p.name, label: p.name}));

export function BonusContent({ onSave, selectedTier }: BonusContentProps) {
  const [isRewardEnabled, setIsRewardEnabled] = useState(false);
  const [isOfferEnabled, setIsOfferEnabled] = useState(false);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);

  const purses = useSelector((state: any) => state.auth.pursePolicies);
  const availablePurses = purses ? purses.map((p: any) => ({id: p.name, label: p.name})) : [];

  const rewardPolicies = useSelector((state: any) => state.auth.rewardPolicies)?.filter((r: any) => r.intendedUse === 'Reward');
  const availableRewards = rewardPolicies ? rewardPolicies.map((p: any) => ({id: p.name, label: p.name})) : [];
  const offers_a = useSelector((state: any) => state.auth.rewardPolicies)?.filter((r: any) => r.intendedUse === 'Offer');
  const availableOffers = offers_a ? offers_a.map((p: any) => ({id: p.name, label: p.name})) : [];

  

  const [isVirtualCurrencyEnabled, setIsVirtualCurrencyEnabled] = useState(true);
  const [virtualCurrencies, setVirtualCurrencies] = useState<VirtualCurrency[]>([
    { id: 'points', value: '100', multiplier: '1', activeInput: 'value' },
    { id: 'cashback', value: '100', multiplier: '1', activeInput: 'value' },
    { id: 'credits', value: '100', multiplier: '1', activeInput: 'value' },
    { id: 'tokens', value: '100', multiplier: '1', activeInput: 'value' }
  ]);

  const handleSave = () => {
    onSave();
  };

  const toggleReward = () => {
    setIsRewardEnabled(!isRewardEnabled);
    if (!isRewardEnabled && rewards.length === 0) {
      setRewards([{ id: availableRewards[0].id, multiplier: '1' }]);
    }
  };

  const toggleOffer = () => {
    setIsOfferEnabled(!isOfferEnabled);
    if (!isOfferEnabled && offers.length === 0) {
      setOffers([{ id: availableOffers[0].id, discount: '1' }]);
    }
  };

  const addReward = () => {
    setRewards(prev => [...prev, { id: availableRewards[0].id, multiplier: '1' }]);
  };

  const removeReward = (index: number) => {
    setRewards(prev => prev.filter((_, i) => i !== index));
  };

  const updateReward = (index: number, field: keyof Reward, value: string) => {
    setRewards(prev => prev.map((reward, i) => 
      i === index ? { ...reward, [field]: value } : reward
    ));
  };

  const addOffer = () => {
    setOffers(prev => [...prev, { id: availableOffers[0].id, discount: '1' }]);
  };

  const removeOffer = (index: number) => {
    setOffers(prev => prev.filter((_, i) => i !== index));
  };

  const updateOffer = (index: number, field: keyof Offer, value: string) => {
    setOffers(prev => prev.map((offer, i) => 
      i === index ? { ...offer, [field]: value } : offer
    ));
  };

  const toggleVirtualCurrency = () => {
    setIsVirtualCurrencyEnabled(!isVirtualCurrencyEnabled);
  };

  const addVirtualCurrency = () => {
    const usedPurseIds = virtualCurrencies.map(vc => vc.id);
    const availablePurse = availablePurses.find((p: any) => !usedPurseIds.includes(p.id));
    
    if (availablePurse) {
      setVirtualCurrencies(prev => [...prev, { 
        id: availablePurse.id, 
        value: '100', 
        multiplier: '1', 
        activeInput: 'value' 
      }]);
    }
  };

  const removeVirtualCurrency = (index: number) => {
    setVirtualCurrencies(prev => prev.filter((_, i) => i !== index));
  };

  const updateVirtualCurrency = (index: number, field: keyof VirtualCurrency, value: string) => {
    setVirtualCurrencies(prev => prev.map((currency, i) => 
      i === index ? { ...currency, [field]: value } : currency
    ));
  };

  const toggleVirtualCurrencyInputType = (index: number) => {
    setVirtualCurrencies(prev => prev.map((currency, i) => 
      i === index ? { 
        ...currency, 
        activeInput: currency.activeInput === 'value' ? 'multiplier' : 'value' 
      } : currency
    ));
  };

  const getAvailablePurses = (currentIndex: number) => {
    const usedPurseIds = virtualCurrencies
      .map((vc, i) => i !== currentIndex ? vc.id : null)
      .filter(Boolean) as string[];
    return availablePurses.filter((p: any) => !usedPurseIds.includes(p.id));
  };

  return (
    <div className="bg-white rounded-xl p-8 shadow-elevation-1">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Award className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-on-surface">Configure Achievement Bonus</h2>
          <p className="text-on-surface-variant">Set up the bonus for reaching this tier</p>
        </div>
      </div>

      {selectedTier && (
        <div className="mb-6 p-4 bg-surface-container-low rounded-lg">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ backgroundColor: selectedTier.color + '20', color: selectedTier.color }}
            >
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-medium text-on-surface">{selectedTier.name}</h3>
              <p className="text-sm text-on-surface-variant">Level {selectedTier.level}</p>
            </div>
          </div>
          <div className="mt-3 pl-[52px]">
            <p className="text-sm text-on-surface-variant">
              Threshold: <span className="text-on-surface">{selectedTier.threshold.toLocaleString()} points</span>
            </p>
          </div>
        </div>
      )}

      <div className="mb-6 flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <p>Configure the bonus that members will receive when they achieve {selectedTier?.name || 'this tier'} level.</p>
      </div>

      <div className="space-y-6">
        <div className="p-5 rounded-lg bg-purple-50">
          <h4 className="text-base font-medium text-purple-800 mb-4">Reward Configuration</h4>
          
          <div className="space-y-4">
            <div className={`rounded-lg border transition-all overflow-hidden ${
              isRewardEnabled
                ? 'border-primary bg-primary/5'
                : 'border-outline-variant'
            }`}>
              <button
                onClick={toggleReward}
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
                              onChange={(e) => updateReward(index, 'id', e.target.value)}
                              className="w-full appearance-none rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
                            >
                              {availableRewards.map((option: any) => (
                                <option key={option.id} value={option.id}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          
                          <div className="relative w-[20%]">
                            <X className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                            <input
                              type="number"
                              value={reward.multiplier}
                              onChange={(e) => updateReward(index, 'multiplier', e.target.value)}
                              className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                              placeholder="Multiplier"
                              min="1"
                            />
                          </div>
                        </div>

                        {rewards.length > 1 && (
                          <button
                            onClick={() => removeReward(index)}
                            className="p-2 text-on-surface-variant hover:bg-surface-container-highest rounded-lg"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={addReward}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-highest transition-colors"
                    >
                      <Plus className="h-5 w-5" />
                      <span className="text-sm font-medium">Add Another Reward</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className={`rounded-lg border transition-all overflow-hidden ${
              isOfferEnabled
                ? 'border-primary bg-primary/5'
                : 'border-outline-variant'
            }`}>
              <button
                onClick={toggleOffer}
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
                              onChange={(e) => updateOffer(index, 'id', e.target.value)}
                              className="w-full appearance-none rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
                            >
                              {availableOffers.map((option: any) => (
                                <option key={option.id} value={option.id}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          
                          <div className="relative w-[20%]">
                            <X className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                            <input
                              type="number"
                              value={offer.discount}
                              onChange={(e) => updateOffer(index, 'discount', e.target.value)}
                              className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                              placeholder="Multiplier"
                              min="1"
                              max="100"
                            />
                          </div>
                        </div>

                        {offers.length > 1 && (
                          <button
                            onClick={() => removeOffer(index)}
                            className="p-2 text-on-surface-variant hover:bg-surface-container-highest rounded-lg"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={addOffer}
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

        <div className="p-5 rounded-lg bg-purple-50">
          <h4 className="text-base font-medium text-purple-800 mb-4">Purse Configuration</h4>
          
          <div className="space-y-4">
            <div className={`rounded-lg border transition-all overflow-hidden ${
              isVirtualCurrencyEnabled
                ? 'border-primary bg-primary/5'
                : 'border-outline-variant'
            }`}>
              <button
                onClick={toggleVirtualCurrency}
                className="flex w-full items-center gap-3 p-3 cursor-pointer"
              >
                <Trophy className="h-5 w-5" />
                <span className="text-sm font-medium">Virtual Currency</span>
                <div className={`ml-auto h-4 w-8 rounded-full transition-colors ${
                  isVirtualCurrencyEnabled ? 'bg-primary' : 'bg-surface-container-highest'
                }`}>
                  <div className={`h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isVirtualCurrencyEnabled ? 'translate-x-4' : 'translate-x-0'
                  }`} />
                </div>
              </button>
              
              {isVirtualCurrencyEnabled && (
                <div className="border-t border-outline-variant p-3 bg-white">
                  <div className="space-y-3">
                    {virtualCurrencies.map((currency, index) => (
                      <div key={index} className="space-y-2 p-3 border border-outline-variant rounded-lg">
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Trophy className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                            <select
                              value={currency.id}
                              onChange={(e) => updateVirtualCurrency(index, 'id', e.target.value)}
                              className="w-full appearance-none rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-10 focus:border-primary focus:ring-2 focus:ring-primary/20"
                            >
                              {getAvailablePurses(index).map((purse: any) => (
                                <option key={purse.id} value={purse.id}>
                                  {purse.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          
                          {virtualCurrencies.length > 1 && (
                            <button
                              onClick={() => removeVirtualCurrency(index)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 className="h-5 w-5" />
                            </button>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => toggleVirtualCurrencyInputType(index)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              currency.activeInput === 'value'
                                ? 'bg-primary text-on-primary'
                                : 'bg-surface-container-high text-on-surface-variant'
                            }`}
                          >
                            <Trophy className="w-4 h-4" />
                            <span>Value</span>
                          </button>
                          <button
                            onClick={() => toggleVirtualCurrencyInputType(index)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              currency.activeInput === 'multiplier'
                                ? 'bg-primary text-on-primary'
                                : 'bg-surface-container-high text-on-surface-variant'
                            }`}
                          >
                            <X className="w-4 h-4" />
                            <span>Multiplier</span>
                          </button>
                        </div>
                        
                        <div className="mt-2">
                          {currency.activeInput === 'value' ? (
                            <div className="relative">
                              <Trophy className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                              <input
                                type="number"
                                value={currency.value}
                                onChange={(e) => updateVirtualCurrency(index, 'value', e.target.value)}
                                className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                placeholder="Enter value"
                                min="1"
                              />
                            </div>
                          ) : (
                            <div className="relative">
                              <X className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                              <input
                                type="number"
                                value={currency.multiplier}
                                onChange={(e) => updateVirtualCurrency(index, 'multiplier', e.target.value)}
                                className="w-full rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                placeholder="Enter multiplier"
                                min="1"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    {virtualCurrencies.length < availablePurses.length && (
                      <button
                        onClick={addVirtualCurrency}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-highest transition-colors"
                      >
                        <Plus className="h-5 w-5" />
                        <span className="text-sm font-medium">Add Another Currency</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-primary p-6 rounded-xl text-on-primary">
          <h3 className="text-lg font-medium mb-4">
            {selectedTier?.name || 'Achievement'} Bonus Benefits
          </h3>
          <p className="text-sm mb-4 text-on-primary/90">
            Members will receive these benefits upon reaching {selectedTier?.name || 'this tier'} level
          </p>
          <div className="space-y-3">
            {isRewardEnabled && rewards.map((reward, index) => (
              <div key={`reward-${index}`} className="flex items-center gap-2">
                <Gift className="h-5 w-5" />
                <span>
                  Receive {availableRewards.find((r: any) => r.id === reward.id)?.label}
                  {reward.multiplier !== '1' && ` (${reward.multiplier}x)`}
                </span>
              </div>
            ))}

            {isOfferEnabled && offers.map((offer, index) => (
              <div key={`offer-${index}`} className="flex items-center gap-2">
                <Tag className="h-5 w-5" />
                <span>
                  Unlock {availableOffers.find((o: any) => o.id === offer.id)?.label}
                  {offer.discount !== '1' && ` (${offer.discount}%)`}
                </span>
              </div>
            ))}
          
            {isVirtualCurrencyEnabled && virtualCurrencies.map((currency, index) => (
              <div key={`currency-${index}`} className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                <span>
                  {currency.activeInput === 'value' 
                    ? `Earn ${currency.value} bonus ${availablePurses.find((p: any) => p.id === currency.id)?.label}`
                    : `Unlock ${currency.multiplier}x ${availablePurses.find((p: any) => p.id === currency.id)?.label} Multiplier`
                  }
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={handleSave}
          className="px-6 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          Save Bonus
        </button>
      </div>
    </div>
  );
}