import React, { useState } from 'react';
import {
  Button,
  Card,
  TextField,
  Switch,
  Select,
} from '@lm-org/rds';
import {
  DollarSign,
  Package,
  X,
  Plus as PlusIcon,
  Trash2,
  Gift,
  Tag,
  Trophy,
  Calendar,
  Settings,
  Eye,
  FileText,
  Users,
  BarChart3,
  Edit,
  ChevronDown,
} from 'lucide-react';

interface OfferConfigProps {
  selectedDefaultTemplate: string | null;
  policyName: string;
  policyDescription: string;
  thresholdType: string;
  setThresholdType: (type: string) => void;
  spendAmount: string;
  setSpendAmount: (amount: string) => void;
  quantityType: string;
  setQuantityType: (type: string) => void;
  primaryProductQuantity: number;
  setPrimaryProductQuantity: (quantity: number) => void;
  tertiaryProductQuantity: number;
  setTertiaryProductQuantity: (quantity: number) => void;
  showTertiaryProduct: boolean;
  setShowTertiaryProduct: (show: boolean) => void;
  rewardEnabled: boolean;
  setRewardEnabled: (enabled: boolean) => void;
  offerEnabled: boolean;
  setOfferEnabled: (enabled: boolean) => void;
  virtualCurrencyEnabled: boolean;
  setVirtualCurrencyEnabled: (enabled: boolean) => void;
  aggregatesEnabled: boolean;
  setAggregatesEnabled: (enabled: boolean) => void;
  rewards: any[];
  setRewards: (rewards: any[]) => void;
  offers: any[];
  setOffers: (offers: any[]) => void;
  virtualCurrencies: any[];
  setVirtualCurrencies: (currencies: any[]) => void;
  aggregates: any[];
  setAggregates: (aggregates: any[]) => void;
  extensions: any[];
  setExtensions: (extensions: any[]) => void;
  showExtendData: boolean;
  setShowExtendData: (show: boolean) => void;
  showAdvancedOptions: boolean;
  setShowAdvancedOptions: (show: boolean) => void;
  canPreview: boolean;
  setCanPreview: (canPreview: boolean) => void;
  addResultToLog: boolean;
  setAddResultToLog: (addToLog: boolean) => void;
  divisions: string;
  setDivisions: (divisions: string) => void;
  maxActivityAge: string;
  setMaxActivityAge: (age: string) => void;
  priority: string;
  setPriority: (priority: string) => void;
}

const OfferConfig: React.FC<OfferConfigProps> = ({
  selectedDefaultTemplate,
  policyName,
  policyDescription,
  thresholdType,
  setThresholdType,
  spendAmount,
  setSpendAmount,
  quantityType,
  setQuantityType,
  primaryProductQuantity,
  setPrimaryProductQuantity,
  tertiaryProductQuantity,
  setTertiaryProductQuantity,
  showTertiaryProduct,
  setShowTertiaryProduct,
  rewardEnabled,
  setRewardEnabled,
  offerEnabled,
  setOfferEnabled,
  virtualCurrencyEnabled,
  setVirtualCurrencyEnabled,
  aggregatesEnabled,
  setAggregatesEnabled,
  rewards,
  setRewards,
  offers,
  setOffers,
  virtualCurrencies,
  setVirtualCurrencies,
  aggregates,
  setAggregates,
  extensions,
  setExtensions,
  showExtendData,
  setShowExtendData,
  showAdvancedOptions,
  setShowAdvancedOptions,
  canPreview,
  setCanPreview,
  addResultToLog,
  setAddResultToLog,
  divisions,
  setDivisions,
  maxActivityAge,
  setMaxActivityAge,
  priority,
  setPriority,
}) => {
  // Loading states for sections
  const [isRewardLoading, setIsRewardLoading] = useState(false);
  const [isOfferLoading, setIsOfferLoading] = useState(false);
  const [isVirtualCurrencyLoading, setIsVirtualCurrencyLoading] = useState(false);
  const [isAggregatesLoading, setIsAggregatesLoading] = useState(false);

  // Handle section activation with loading
  const handleRewardToggle = (enabled: boolean) => {
    if (enabled) {
      setIsRewardLoading(true);
      setTimeout(() => {
        setRewardEnabled(true);
        setIsRewardLoading(false);
      }, 800);
    } else {
      setRewardEnabled(false);
    }
  };

  const handleOfferToggle = (enabled: boolean) => {
    if (enabled) {
      setIsOfferLoading(true);
      setTimeout(() => {
        setOfferEnabled(true);
        setIsOfferLoading(false);
      }, 800);
    } else {
      setOfferEnabled(false);
    }
  };

  const handleVirtualCurrencyToggle = (enabled: boolean) => {
    if (enabled) {
      setIsVirtualCurrencyLoading(true);
      setTimeout(() => {
        setVirtualCurrencyEnabled(true);
        setIsVirtualCurrencyLoading(false);
      }, 800);
    } else {
      setVirtualCurrencyEnabled(false);
    }
  };

  const handleAggregatesToggle = (enabled: boolean) => {
    if (enabled) {
      setIsAggregatesLoading(true);
      setTimeout(() => {
        setAggregatesEnabled(true);
        setIsAggregatesLoading(false);
      }, 800);
    } else {
      setAggregatesEnabled(false);
    }
  };
  // Get template-specific content
  const getTemplateContent = (template: string | null) => {
    switch (template) {
      case 'spend':
        return {
          name: 'Spend & Earn',
          description: 'Earn rewards based on spending amount',
          previewTitle: 'Spend & Earn Promotion',
          previewSubtitle: 'Earn points for every dollar spent',
          icon: DollarSign
        };
      case 'quantity':
        return {
          name: 'Buy X Get Y',
          description: 'Purchase specific quantities to get rewards',
          previewTitle: 'Buy X Get Y Promotion',
          previewSubtitle: 'Buy more, get more rewards',
          icon: Package
        };
      case 'enrollment':
        return {
          name: 'Welcome Bonus',
          description: 'Special rewards for new members',
          previewTitle: 'Welcome Bonus Promotion',
          previewSubtitle: 'Join and get instant rewards',
          icon: Gift
        };
      case 'tier':
        return {
          name: 'Tier Upgrade',
          description: 'Advance to higher loyalty tiers',
          previewTitle: 'Tier Upgrade Promotion',
          previewSubtitle: 'Level up your membership',
          icon: Trophy
        };
      default:
        return {
          name: 'Custom Promotion',
          description: 'Build from scratch',
          previewTitle: 'Custom Promotion',
          previewSubtitle: 'Build from scratch',
          icon: Settings
        };
    }
  };

  const templateContent = getTemplateContent(selectedDefaultTemplate);

  return (
    <div className="bg-[--md-sys-color-surface-container-lowest] h-full flex flex-col">
      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Offer Configuration (60%) */}
        <div className="p-6 overflow-y-auto border-r border-[--md-sys-color-outline-variant] w-4/6">
          <div className="max-w-[600px]">
            <div className="flex items-start gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-[--md-sys-color-primary] flex items-center justify-center flex-shrink-0 mt-1">
                <Gift className="w-5 h-5 text-[--md-sys-color-on-primary]" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-[--md-sys-color-on-surface]">Offer Configuration</h2>
                <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                  Configure rewards, offers, and virtual currency settings
                </p>
              </div>
            </div>

            {/* Reward & Offer Configuration */}
            <Card className="p-4 mb-6 !bg-[--md-sys-color-surface-container] !rounded-lg">
                <h4 className="text-md font-semibold text-[--md-sys-color-primary] mb-4">Reward & Offer Configuration</h4>
                
                {/* Reward Section */}
                <Card className="p-4 py-2 mb-4 bg-white border border-[--md-sys-color-outline-variant] rounded-lg">
                <div className="flex items-center justify-between cursor-pointer rounded p-2 -m-2 transition-colors" onClick={() => handleRewardToggle(!rewardEnabled)}>
                    <div className="flex items-center gap-3">
                    <Gift className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
                    <span className="text-[--md-sys-color-on-surface] font-medium text-sm">Reward</span>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                    <Switch checked={rewardEnabled} onChange={handleRewardToggle} className='mt-2' size='small' />
                    </div>
                </div>
                
                {isRewardLoading ? (
                    <div className="space-y-3 mb-2">
                        <div className="flex items-center gap-3 mt-3">
                            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
                            <div className="h-10 w-20 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    </div>
                ) : rewardEnabled && (
                    <div className="space-y-3 mb-2">
                    {rewards.map((reward, index) => (
                        <div key={reward.id}>
                            {index > 0 && (
                                <div className="border-t border-[--md-sys-color-outline-variant] my-4"></div>
                            )}
                            <div className="flex items-center gap-3 mt-3">
                        <div className="w-full relative">
                            <Select
                            id={`reward-type-${reward.id}`}
                            label="Reward Type"
                                value={reward.type}
                            onChange={(value) => {
                                const newRewards = rewards.map(r => 
                                r.id === reward.id ? { ...r, type: value as string } : r
                                );
                                setRewards(newRewards);
                                }}
                            options={[
                                { value: '$10 off on purchase', label: '$10 off on purchase', icon: <Gift className="w-4 h-4" /> },
                                { value: '$25 off on purchase', label: '$25 off on purchase', icon: <Gift className="w-4 h-4" /> },
                                { value: '$50 off on purchase', label: '$50 off on purchase', icon: <Gift className="w-4 h-4" /> },
                                { value: '$100 off on purchase', label: '$100 off on purchase', icon: <Gift className="w-4 h-4" /> },
                                { value: 'Free shipping', label: 'Free shipping', icon: <Package className="w-4 h-4" /> }
                            ]}
                            />
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm text-[--md-sys-color-on-surface-variant] mt-5">×</span>
                            <TextField
                            id={`reward-multiplier-${reward.id}`}
                            label="Multiplier"
                            type="number"
                            value={reward.multiplier?.toString() || '1'}
                            onChange={(e) => {
                                const newRewards = rewards.map(r => 
                                r.id === reward.id ? { ...r, multiplier: parseInt(e.target.value) || 1 } : r
                                );
                                setRewards(newRewards);
                            }}
                            className="w-30"
                            prefix={<X className="w-4 h-4" />}
                            />
                        </div>
                        {rewards.length > 1 && (
                            <Button 
                            size="icon" 
                            variant="outlined"
                            color="error"
                            onClick={() => setRewards(rewards.filter(r => r.id !== reward.id))}
                            className="!mt-4"
                            >
                            <Trash2 className="w-4 h-4" />
                            </Button>
                        )}
                            </div>
                        </div>
                    ))}
                    <Button 
                        variant="outlined" 
                        startIcon={<PlusIcon className="w-4 h-4" />}
                        onClick={() => setRewards([...rewards, { 
                        id: Math.max(...rewards.map(r => r.id)) + 1, 
                        type: '$10 off on purchase', 
                        multiplier: 1 
                        }])}
                        className="w-full !mt-5 !mb-2"
                    >
                        Add Another Reward
                    </Button>
                    </div>
                )}
                </Card>

                {/* Offer Section */}
                <Card className="p-4 py-2 bg-white border border-[--md-sys-color-outline-variant] rounded-lg">
                <div className="flex items-center justify-between cursor-pointer rounded p-2 -m-2 transition-colors" onClick={() => handleOfferToggle(!offerEnabled)}>
                    <div className="flex items-center gap-3">
                    <Tag className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
                    <span className="text-[--md-sys-color-on-surface] font-medium text-sm">Offer</span>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                    <Switch checked={offerEnabled} onChange={handleOfferToggle} className='mt-2' size='small' />
                    </div>
                </div>
                
                {isOfferLoading ? (
                    <div className="space-y-3 mb-2">
                        <div className="flex items-center gap-3 mt-3">
                            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
                            <div className="h-10 w-20 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    </div>
                ) : offerEnabled && (
                    <div className="space-y-3">
                    {offers.map((offer, index) => (
                        <div key={offer.id}>
                            {index > 0 && (
                                <div className="border-t border-[--md-sys-color-outline-variant] my-4"></div>
                            )}
                            <div className="flex items-center gap-3 mt-3">
                        <div className="w-full relative">
                            <Select
                            id={`offer-type-${offer.id}`}
                            label="Offer Type"
                                value={offer.type}
                            onChange={(value) => {
                                const newOffers = offers.map(o => 
                                o.id === offer.id ? { ...o, type: value as string } : o
                                );
                                setOffers(newOffers);
                                }}
                            options={[
                                { value: '10% off on total purchase', label: '10% off on total purchase', icon: <Tag className="w-4 h-4" /> },
                                { value: '15% off on total purchase', label: '15% off on total purchase', icon: <Tag className="w-4 h-4" /> },
                                { value: '20% off on total purchase', label: '20% off on total purchase', icon: <Tag className="w-4 h-4" /> },
                                { value: '25% off on total purchase', label: '25% off on total purchase', icon: <Tag className="w-4 h-4" /> },
                                { value: 'Buy 1 Get 1', label: 'Buy 1 Get 1', icon: <Tag className="w-4 h-4" /> },
                                { value: 'Buy 2 Get 1', label: 'Buy 2 Get 1', icon: <Tag className="w-4 h-4" /> }
                            ]}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-[--md-sys-color-on-surface-variant] mt-5">×</span>
                            <TextField
                            id={`offer-multiplier-${offer.id}`}
                            label="Multiplier"
                            type="number"
                            value={offer.multiplier.toString()}
                            onChange={(e) => {
                                const newOffers = offers.map(o => 
                                o.id === offer.id ? { ...o, multiplier: parseInt(e.target.value) || 1 } : o
                                );
                                setOffers(newOffers);
                            }}
                            className="w-30"
                            prefix={<X className="w-4 h-4" />}
                            />
                        </div>
                        {offers.length > 1 && (
                            <Button 
                            size="icon" 
                            variant="outlined"
                            color="error"
                            onClick={() => setOffers(offers.filter(o => o.id !== offer.id))}
                            className="!mt-4"
                            >
                            <Trash2 className="w-4 h-4" />
                            </Button>
                        )}
                            </div>
                        </div>
                    ))}
                    <Button 
                        variant="outlined" 
                        startIcon={<PlusIcon className="w-4 h-4" />}
                        onClick={() => setOffers([...offers, { 
                        id: Math.max(...offers.map(o => o.id)) + 1, 
                        type: '10% off on total purchase', 
                        multiplier: 1 
                        }])}
                        className="w-full !mt-5 !mb-2"
                    >
                        Add Another Offer
                    </Button>
                    </div>
                )}
                </Card>
            </Card>

            {/* Purse Configuration */}
            <Card className="p-4 mb-6 !bg-[--md-sys-color-surface-container-low] !rounded-lg">
                <h4 className="text-md font-semibold text-[--md-sys-color-primary] mb-4">Purse Configuration</h4>
                
                {/* Virtual Currency Section */}
                <Card className="p-4 py-2 mb-4 bg-white border border-[--md-sys-color-outline-variant] rounded-lg">
                <div className="flex items-center justify-between cursor-pointer rounded p-2 -m-2 transition-colors" onClick={() => handleVirtualCurrencyToggle(!virtualCurrencyEnabled)}>
                    <div className="flex items-center gap-3">
                    <Trophy className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
                    <span className="text-[--md-sys-color-on-surface] font-medium text-sm">Virtual Currency</span>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                    <Switch checked={virtualCurrencyEnabled} onChange={handleVirtualCurrencyToggle} className='mt-2' size='small' />
                    </div>
                </div>
                
                {isVirtualCurrencyLoading ? (
                    <div className="mt-4 space-y-4">
                        <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
                        <div className="flex gap-2">
                            <div className="h-10 flex-1 bg-gray-200 rounded animate-pulse"></div>
                            <div className="h-10 flex-1 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="h-10 flex-1 bg-gray-200 rounded animate-pulse"></div>
                            <div className="h-10 w-10 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    </div>
                ) : virtualCurrencyEnabled && (
                    <div className="mt-4 space-y-4 mb-2">
                    {virtualCurrencies.map((currency, index) => (
                        <div key={currency.id}>
                            <Card className="p-4 mb-4 bg-white border border-[--md-sys-color-outline-variant] rounded-lg">
                            <div className="space-y-3">
                            {/* Currency Type Select - Full Width */}
                            <div className="flex items-center gap-3">
                                <Select
                                id={`currency-type-${currency.id}`}
                                label="Currency Type"
                                value={currency.type}
                                onChange={(value) => {
                                    const newVirtualCurrencies = virtualCurrencies.map(vc => 
                                    vc.id === currency.id ? { ...vc, type: value as string } : vc
                                    );
                                    setVirtualCurrencies(newVirtualCurrencies);
                                }}
                                options={[
                                    { value: 'Points', label: 'Points', icon: <Trophy className="w-4 h-4" /> },
                                    { value: 'Cashback', label: 'Cashback', icon: <DollarSign className="w-4 h-4" /> },
                                    { value: 'Credits', label: 'Credits', icon: <Trophy className="w-4 h-4" /> },
                                    { value: 'Tokens', label: 'Tokens', icon: <Trophy className="w-4 h-4" /> }
                                ]}
                                />
                                {virtualCurrencies.length > 1 && (
                                    <Button
                                        size="icon" 
                                        variant="outlined"
                                        color="error"
                                        onClick={() => setVirtualCurrencies(virtualCurrencies.filter(vc => vc.id !== currency.id))}
                                        className="!mt-4"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                )}
                            </div>
                            
                            {/* Value/Multiplier Options */}
                            <div className="flex gap-2">
                                <Button
                                    variant={currency.valueType === 'value' || currency.valueType === 'fixed' ? 'filled' : 'outlined'}
                                    startIcon={
                                        <div className="w-4 h-4">
                                            <svg viewBox="0 0 24 24" fill="currentColor">
                                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                                            </svg>
                                        </div>
                                    }
                                    onClick={() => {
                                        const newVirtualCurrencies = virtualCurrencies.map(vc => 
                                            vc.id === currency.id ? { ...vc, valueType: 'value' } : vc
                                        );
                                        setVirtualCurrencies(newVirtualCurrencies);
                                    }}
                                >
                                    Value
                                </Button>
                                <Button
                                    variant={currency.valueType === 'multiplier' ? 'filled' : 'outlined'}
                                    startIcon={
                                          <X className="w-4 h-4" />
                                    }
                                    onClick={() => {
                                        const newVirtualCurrencies = virtualCurrencies.map(vc => 
                                            vc.id === currency.id ? { ...vc, valueType: 'multiplier' } : vc
                                        );
                                        setVirtualCurrencies(newVirtualCurrencies);
                                    }}
                                >
                                    Multiplier
                                </Button>
                            </div>
                            
                            {/* Input Field */}
                            <div className="flex items-center gap-3">
                                <TextField
                                    id={`currency-amount-${currency.id}`}
                                    label={currency.valueType === 'value' || currency.valueType === 'fixed' ? 'Points' : 'Multiplier'}
                                    type="number"
                                    value={currency.amount.toString()}
                                    onChange={(e) => {
                                        const newVirtualCurrencies = virtualCurrencies.map(vc => 
                                            vc.id === currency.id ? { ...vc, amount: parseInt(e.target.value) || 1 } : vc
                                        );
                                        setVirtualCurrencies(newVirtualCurrencies);
                                    }}
                                    className="flex-1"
                                    prefix={
                                        currency.valueType === 'value' || currency.valueType === 'fixed' ? (
                                            <Trophy className="w-4 h-4" />
                                        ) : (
                                              <X className="w-4 h-4" />
                                        )
                                    }
                                />
                            </div>
                            </div>
                            </Card>
                        </div>
                    ))}
                    
                    <Button 
                        variant="outlined" 
                        startIcon={<PlusIcon className="w-4 h-4" />}
                        className="w-full !mt-5 !mb-2"
                        onClick={() => {
                        const newVirtualCurrencies = [...virtualCurrencies, {
                            id: Date.now(),
                            type: 'Points',
                            valueType: 'multiplier',
                            amount: 1
                        }];
                        setVirtualCurrencies(newVirtualCurrencies);
                        }}
                    >
                        Add Another Currency
                    </Button>
                    </div>
                )}
                </Card>

                {/* Aggregates Section */}
                <Card className="p-4 py-2 mb-4 bg-white border border-[--md-sys-color-outline-variant] rounded-lg">
                <div className="flex items-center justify-between cursor-pointer rounded p-2 -m-2 transition-colors" onClick={() => handleAggregatesToggle(!aggregatesEnabled)}>
                    <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
                    <span className="text-[--md-sys-color-on-surface] font-medium text-sm">Aggregates</span>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                    <Switch checked={aggregatesEnabled} onChange={handleAggregatesToggle} className='mt-2' size='small' />
                    </div>
                </div>
                
                {isAggregatesLoading ? (
                    <div className="mt-4 space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
                            <div className="h-10 w-10 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    </div>
                ) : aggregatesEnabled && (
                    <div className="mt-4 space-y-3 mb-2">
                    {aggregates.map((aggregate, index) => (
                        <div key={aggregate.id}>
                            {index > 0 && (
                                <div className="border-t border-[--md-sys-color-outline-variant] my-4"></div>
                            )}
                            <div className="flex items-center mt-8">
                        <div className="w-full relative">
                            <Select
                            id={`aggregate-type-${aggregate.id}`}
                            label="Aggregate Type"
                            value={aggregate.type}
                            onChange={(value) => {
                                const newAggregates = aggregates.map(agg => 
                                agg.id === aggregate.id ? { ...agg, type: value as string } : agg
                                );
                                setAggregates(newAggregates);
                            }}
                            options={[
                                { value: 'Daily Rollup', label: 'Daily Rollup', icon: <Calendar className="w-4 h-4" /> },
                                { value: 'Weekly Summary', label: 'Weekly Summary', icon: <Calendar className="w-4 h-4" /> },
                                { value: 'Monthly Report', label: 'Monthly Report', icon: <Calendar className="w-4 h-4" /> },
                                { value: 'Quarterly Analysis', label: 'Quarterly Analysis', icon: <Calendar className="w-4 h-4" /> },
                                { value: 'Annual Overview', label: 'Annual Overview', icon: <Calendar className="w-4 h-4" /> }
                            ]}
                        />
                    </div>
                <div className="flex items-center gap-2">
                            {aggregates.length > 1 && (
                            <Button
                            size="icon" 
                            variant="outlined"
                            color="error"
                                onClick={() => setAggregates(aggregates.filter(agg => agg.id !== aggregate.id))}
                                className="!mt-4"
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                            )}
                </div>
                            </div>
                        </div>
                    ))}
                    
                    <Button 
                        variant="outlined" 
                        startIcon={<PlusIcon className="w-4 h-4" />}
                        className="w-full !mt-5"
                        onClick={() => {
                        const newAggregates = [...aggregates, {
                            id: Date.now(),
                            type: 'Daily Rollup'
                        }];
                            setAggregates(newAggregates);
                        }}
                    >
                        Add Another Aggregate
                    </Button>
                </div>
                )}
                </Card>
            </Card>

            {/* Extend Data */}
            <Card className="p-4 mb-6 !bg-[--md-sys-color-surface-container-low] !rounded-lg">
                <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setShowExtendData(!showExtendData)}
                >
                <div className="flex items-center gap-2">
                    <PlusIcon className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
                    <h4 className="text-md font-semibold text-[--md-sys-color-primary]">Extend Data</h4>
                </div>
                <ChevronDown className={`w-5 h-5 text-[--md-sys-color-on-surface-variant] transition-transform ${showExtendData ? 'rotate-180' : ''}`} />
                </div>
                
                {showExtendData && (
                <div className="mt-4 space-y-4">
                    <div className="p-4 bg-white border border-[--md-sys-color-outline-variant] rounded-lg">
                    {extensions.map((extension, index) => (
                        <div key={extension.id} className="space-y-4">
                        {/* Extension Header with Remove Button */}
                        <div className="flex items-center justify-between">
                            <h5 className="text-sm font-medium text-[--md-sys-color-on-surface]">
                            Extension {index + 1}
                            </h5>
                            {extensions.length > 1 && (
                            <Button
                                size="icon"
                                variant="outlined"
                                color="error"
                                onClick={() => setExtensions(extensions.filter(ext => ext.id !== extension.id))}
                                className="!mt-4"
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                            )}
                        </div>
                        
                        {/* Extension Type Dropdown */}
                        <div className="relative">
                            <Select
                            id={`extension-type-${extension.id}`}
                            label="Extension Type"
                            value={extension.type}
                            onChange={(value) => {
                                const newExtensions = extensions.map(ext => 
                                ext.id === extension.id ? { ...ext, type: value as string } : ext
                                );
                                setExtensions(newExtensions);
                            }}
                            options={[
                                { value: 'Bonus Points', label: 'Bonus Points', icon: <Package className="w-4 h-4" /> },
                                { value: 'Extra Credits', label: 'Extra Credits', icon: <Package className="w-4 h-4" /> },
                                { value: 'Loyalty Points', label: 'Loyalty Points', icon: <Package className="w-4 h-4" /> },
                                { value: 'Cashback', label: 'Cashback', icon: <DollarSign className="w-4 h-4" /> }
                            ]}
                            />
                        </div>
                        
                        {/* Description Input and Points Display */}
                        <div className="flex items-center gap-4 mb-2">
                            <div className="flex-1">
                            <TextField
                                id={`extension-description-${extension.id}`}
                                label="Description"
                                placeholder="Enter description"
                                value={extension.description}
                                onChange={(e) => {
                                const newExtensions = extensions.map(ext => 
                                    ext.id === extension.id ? { ...ext, description: e.target.value } : ext
                                );
                                setExtensions(newExtensions);
                                }}
                                prefix={<Edit className="w-4 h-4" />}
                            />
                            </div>
                            <div className="text-[--md-sys-color-primary] font-medium whitespace-nowrap mt-4">
                            : {extension.points} Points
                            </div>
                        </div>
                        
                        {/* Separator line between extensions */}
                        {index < extensions.length - 1 && (
                            <div className="border-t border-[--md-sys-color-outline-variant] pt-4"></div>
                        )}
                        </div>
                    ))}
                    
                    {/* Add Another Extension Button */}
                    <Button 
                        variant="outlined" 
                        startIcon={<PlusIcon className="w-4 h-4" />}
                        onClick={() => setExtensions([...extensions, { 
                        id: Date.now(), 
                        type: 'Bonus Points', 
                        description: '', 
                        points: 'XXX' 
                        }])}
                        className="w-full !mt-4"
                    >
                        Add Another Extension
                    </Button>
                    </div>
                </div>
                )}
            </Card>

            {/* Advanced Options */}
            <Card className="p-4 mb-6 !rounded-lg !bg-[--md-sys-color-surface-container-low]">
                <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
                >
                <div className="flex items-center gap-2">
                    <Settings className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
                    <h4 className="text-md font-semibold text-[--md-sys-color-primary]">Advanced Options</h4>
                </div>
                <ChevronDown className={`w-5 h-5 text-[--md-sys-color-on-surface-variant] transition-transform ${showAdvancedOptions ? 'rotate-180' : ''}`} />
                </div>
                
                {showAdvancedOptions && (
                <div className="mt-4 space-y-4">
                    <div className="flex items-center justify-between cursor-pointer rounded-lg p-3 -m-1 transition-all duration-200 border border-[--md-sys-color-outline-variant]/20 bg-[--md-sys-color-surface-container-lowest]" onClick={() => setCanPreview(!canPreview)}>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[--md-sys-color-primary-container] flex items-center justify-center">
                        <Eye className="w-4 h-4 text-[--md-sys-color-on-primary-container]" />
                        </div>
                        <div>
                        <span className="text-sm font-semibold text-[--md-sys-color-on-surface]">Can Preview</span>
                        <p className="text-xs text-[--md-sys-color-on-surface-variant]">Enable preview functionality</p>
                        </div>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                    <Switch checked={canPreview} onChange={setCanPreview} size='small' />
                    </div>
                    </div>
                    
                    <div className="flex items-center justify-between cursor-pointer rounded-lg p-3 -m-1 transition-all duration-200 border border-[--md-sys-color-outline-variant]/20 bg-[--md-sys-color-surface-container-lowest]" onClick={() => setAddResultToLog(!addResultToLog)}>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[--md-sys-color-secondary-container] flex items-center justify-center">
                        <FileText className="w-4 h-4 text-[--md-sys-color-on-tertiary-container]" />
                        </div>
                        <div>
                        <span className="text-sm font-semibold text-[--md-sys-color-on-surface]">Add Result To Log</span>
                        <p className="text-xs text-[--md-sys-color-on-surface-variant]">Log results for tracking</p>
                        </div>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                    <Switch checked={addResultToLog} onChange={setAddResultToLog} size='small' />
                    </div>
                    </div>
                    
                    <div className="relative">
                    <Select
                        id="divisions"
                        label="Divisions"
                        value={divisions}
                        onChange={(value) => setDivisions(value as string)}
                        options={[
                        { value: 'all', label: 'All', icon: <Users className="w-4 h-4" /> },
                        { value: 'north-america', label: 'North America', icon: <Users className="w-4 h-4" /> },
                        { value: 'europe', label: 'Europe', icon: <Users className="w-4 h-4" /> },
                        { value: 'asia', label: 'Asia', icon: <Users className="w-4 h-4" /> },
                        { value: 'australia', label: 'Australia', icon: <Users className="w-4 h-4" /> }
                        ]}
                    />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <TextField
                        id="max-activity-age"
                        label="Max Activity Age (days)"
                        type="number"
                        value={maxActivityAge}
                        onChange={(e) => setMaxActivityAge(e.target.value)}
                        placeholder="Enter days"
                        prefix={<Calendar className="w-4 h-4" />}
                        />
                    </div>
                    
                    <div>
                        <TextField
                        id="priority"
                        label="Priority (1-10)"
                        type="number"
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        placeholder="Enter priority (1-10)"
                        prefix={<BarChart3 className="w-4 h-4" />}
                        />
                    </div>
                    </div>
                </div>
                )}
            </Card>
            </div>
        </div>

        {/* Right Panel - Promo Preview (40%) */}
        <div className=" p-6 overflow-y-auto w-2/6">
          {/* Promo Preview */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface] mb-3">Promo Preview</h3>
            <Card className="p-6 !bg-[--md-sys-color-primary] text-white rounded-xl shadow-lg">
              {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <templateContent.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold text-white">
                      {selectedDefaultTemplate === 'custom' ? policyName : templateContent.name}
                    </h4>
                    <p className="text-sm text-white/80">
                      {selectedDefaultTemplate === 'custom' ? policyDescription : templateContent.description}
                    </p>
                  </div>
                </div>
              
              <div className="space-y-6">
                {/* Configuration Section */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-sm font-semibold text-white uppercase tracking-wide">Threshold</span>
                  </div>
                  <div className="space-y-3 ml-8">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 flex items-center justify-center">
                      <Tag className="w-4 h-4 text-white/90" />
                      </div>
                      <span className="text-sm text-white/90">
                        <span className="font-medium">Purchase Type:</span> {thresholdType === 'spend' ? 'Spend Based' : 
                                           thresholdType === 'quantity' ? 'Quantity Based' : 
                                           'No Threshold'}
                      </span>
                    </div>
                    
                    {/* Show quantity-specific details only when quantity is selected */}
                    {thresholdType === 'quantity' && quantityType && (
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">#</span>
                        </div>
                        <span className="text-sm text-white/90">
                          <span className="font-medium">Selection Type:</span> {quantityType === 'mix-match' ? 'Mix & Match' :
                                             quantityType === 'combo' ? 'Combo' :
                                             quantityType === 'generic' ? 'Generic' : 'None'}
                        </span>
                      </div>
                    )}
                    
                    {/* Show spend amount only when spend is selected and amount is set */}
                    {thresholdType === 'spend' && spendAmount && (
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 flex items-center justify-center">
                        <DollarSign className="w-4 h-4 text-white/90" />
                        </div>
                        <span className="text-sm text-white/90">
                          <span className="font-medium">Minimum Spend:</span> ${spendAmount}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Requirements Section - Only show for quantity-based selections, not spend */}
                {((thresholdType === 'quantity' && (quantityType === 'generic' || quantityType === 'combo' || quantityType === 'mix-match')) || 
                  thresholdType === 'none') && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm font-semibold text-white uppercase tracking-wide">Requirements</span>
                    </div>
                    <div className="space-y-3 ml-8">
                      {thresholdType === 'quantity' && quantityType === 'generic' && (
                        <>
                          <div className="flex items-center gap-3">
                            <div className="w-5 h-5 flex items-center justify-center">
                            <Package className="w-4 h-4 text-white/90" />
                            </div>
                            <span className="text-sm text-white/90">
                              <span className="font-medium">Primary Products:</span> 1
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-5 h-5 flex items-center justify-center">
                            <Package className="w-4 h-4 text-white/90" />
                            </div>
                            <span className="text-sm text-white/90">
                              <span className="font-medium">Secondary Products:</span> 1
                            </span>
                          </div>
                          {showTertiaryProduct && (
                            <div className="flex items-center gap-3">
                              <div className="w-5 h-5 flex items-center justify-center">
                              <Package className="w-4 h-4 text-white/90" />
                              </div>
                              <span className="text-sm text-white/90">
                                <span className="font-medium">Tertiary Products:</span> {tertiaryProductQuantity}
                              </span>
                            </div>
                          )}
                        </>
                      )}
                      {thresholdType === 'quantity' && quantityType === 'combo' && (
                        <>
                          <div className="flex items-center gap-3">
                            <div className="w-5 h-5 flex items-center justify-center">
                            <Package className="w-4 h-4 text-white/90" />
                            </div>
                            <span className="text-sm text-white/90">
                              <span className="font-medium">Primary Products:</span> 1
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-5 h-5 flex items-center justify-center">
                            <Package className="w-4 h-4 text-white/90" />
                            </div>
                            <span className="text-sm text-white/90">
                              <span className="font-medium">Secondary Products:</span> 1
                            </span>
                          </div>
                          {showTertiaryProduct && (
                            <div className="flex items-center gap-3">
                              <div className="w-5 h-5 flex items-center justify-center">
                              <Package className="w-4 h-4 text-white/90" />
                              </div>
                              <span className="text-sm text-white/90">
                                <span className="font-medium">Tertiary Products:</span> {tertiaryProductQuantity}
                              </span>
                            </div>
                          )}
                        </>
                      )}
                      {thresholdType === 'quantity' && quantityType === 'mix-match' && (
                        <div className="flex items-center gap-3">
                          <div className="w-5 h-5 flex items-center justify-center">
                          <Package className="w-4 h-4 text-white/90" />
                          </div>
                          <span className="text-sm text-white/90">
                            <span className="font-medium">Quantity:</span> 1
                          </span>
                        </div>
                      )}
                      {thresholdType === 'none' && (
                        <div className="flex items-center gap-3">
                          <div className="w-4 h-4 bg-white/20 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs font-bold">✓</span>
                          </div>
                          <span className="text-sm text-white/90">
                            <span className="font-medium">No requirements</span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Rewards & Offers Section */}
                {(rewardEnabled || offerEnabled) && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm font-semibold text-white uppercase tracking-wide">Rewards & Offers</span>
                    </div>
                    <div className="space-y-3 ml-8">
                      {/* Rewards */}
                      {rewardEnabled && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Gift className="w-4 h-4 text-white/90" />
                            <span className="text-sm font-semibold text-white/90">Rewards:</span>
                          </div>
                          {rewards.length > 0 ? (
                            <div className="ml-6 space-y-1">
                              {rewards.map((reward, index) => (
                                <div key={index} className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-white/60 rounded-full"></div>
                                  <span className="text-sm text-white/90">
                                    {reward.type} {reward.multiplier && reward.multiplier > 1 && `(x${reward.multiplier})`}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="ml-6">
                              <span className="text-sm text-white/60">Not configured</span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Offers */}
                      {offerEnabled && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Tag className="w-4 h-4 text-white/90" />
                            <span className="text-sm font-semibold text-white/90">Offers:</span>
                          </div>
                          {offers.length > 0 ? (
                            <div className="ml-6 space-y-1">
                              {offers.map((offer, index) => (
                                <div key={index} className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-white/60 rounded-full"></div>
                                  <span className="text-sm text-white/90">
                                    {offer.type} {offer.multiplier && offer.multiplier > 1 && `(x${offer.multiplier})`}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="ml-6">
                              <span className="text-sm text-white/60">Not configured</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Virtual Currency Section */}
                {virtualCurrencyEnabled && (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm font-semibold text-white uppercase tracking-wide">Virtual Currency</span>
                    </div>
                    <div className="space-y-3 ml-8">
                      {virtualCurrencies.length > 0 ? (
                        <div className="space-y-2">
                          {virtualCurrencies.map((currency, index) => (
                            <div key={index} className="flex items-center gap-3">
                              <div className="w-5 h-5 flex items-center justify-center">
                              <Trophy className="w-4 h-4 text-white/90" />
                              </div>
                              <span className="text-sm text-white/90">
                                <span className="font-medium">{currency.type || 'Points'}</span>
                                {currency.valueType === 'multiplier' && currency.amount && (
                                  <span className="ml-2 text-white/80">(Multiplier: x{currency.amount})</span>
                                )}
                                {currency.valueType === 'fixed' && currency.amount && (
                                  <span className="ml-2 text-white/80">(Value: {currency.amount} points)</span>
                                )}
                                {currency.valueType === 'value' && currency.amount && (
                                  <span className="ml-2 text-white/80">(Value: {currency.amount} points)</span>
                                )}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <div className="w-5 h-5 flex items-center justify-center">
                          <Trophy className="w-4 h-4 text-white/60" />
                          </div>
                          <span className="text-sm text-white/60">
                            <span className="font-medium">Not configured</span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfferConfig;
