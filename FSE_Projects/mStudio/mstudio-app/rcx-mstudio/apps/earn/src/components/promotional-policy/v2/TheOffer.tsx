import React, { useState, useEffect } from 'react';
import {
  Card,
  TextField
} from '@lm-org/rds';
import {
  Gift,
  Star,
  Target,
  Layers,
  Package,
  Gamepad2,
  Award,
  DollarSign,
  Settings,
  TrendingUp,
  Sparkles,
  CheckCircle,
  Info,
  Lightbulb,
  Coins,
  Zap,
  Clock,
  RotateCcw,
  Calculator
} from 'lucide-react';

interface TheOfferProps {
  selectedTrigger: string;
  promotionType: string;
  onPromotionTypeChange: (type: string) => void;
  onResetToStep1?: () => void;
}

const TheOffer: React.FC<TheOfferProps> = ({
  selectedTrigger,
  promotionType,
  onPromotionTypeChange,
  onResetToStep1
}) => {
  const [bonusPoints, setBonusPoints] = useState('500');
  const [multiplier, setMultiplier] = useState('3');
  const [tierPoints, setTierPoints] = useState('');
  const [isLoadingRightSection, setIsLoadingRightSection] = useState(false);

  // Simulate loading when promotionType changes
  useEffect(() => {
    if (promotionType) {
      setIsLoadingRightSection(true);
      const timer = setTimeout(() => {
        setIsLoadingRightSection(false);
      }, 800); // 800ms loading time

      return () => clearTimeout(timer);
    }
  }, [promotionType]);

  // Handle promotion type selection with toggle behavior
  const handlePromotionTypeChange = (type: string) => {
    // If clicking on the same promotion type, reset to step 1
    if (promotionType === type && onResetToStep1) {
      onResetToStep1();
    } else {
      onPromotionTypeChange(type);
    }
  };

  // Reset functions for each promotion type
  const resetBonusPoints = () => {
    setBonusPoints('500');
  };

  const resetPointMultiplier = () => {
    setMultiplier('3');
  };

  const resetTieredThresholds = () => {
    setTierPoints('');
  };

  const resetGamifiedReward = () => {
    // Reset any gamified reward specific state if needed
  };


  // Helper function to create styled chip with icon and color variants
  const createIconChip = (label: string, icon: React.ReactNode, color: 'blue' | 'green' | 'purple' | 'orange' | 'teal' | 'indigo' | 'custom-purple' = 'blue') => {
    const colorClasses = {
      blue: 'border-blue-200 bg-blue-50 text-blue-700',
      green: 'border-green-200 bg-green-50 text-green-700',
      purple: 'border-purple-200 bg-purple-50 text-purple-700',
      'custom-purple': 'border-[#6b21a8] bg-[#6b21a8]/10 text-[#6b21a8]',
      orange: 'border-orange-200 bg-orange-50 text-orange-700',
      teal: 'border-teal-200 bg-teal-50 text-teal-700',
      indigo: 'border-indigo-200 bg-indigo-50 text-indigo-700'
    };
    
    return (
      <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs ${colorClasses[color]}`}>
        {icon}
        <span>{label}</span>
      </div>
    );
  };

  const promotionTypes = [
    {
      id: 'bonus-points',
      title: 'Bonus Points',
      description: 'Awards a fixed, lump-sum of points.',
      example: 'Get 500 bonus points when you sign up for our newsletter.',
      icon: <Award className="w-5 h-5" />,
      color: 'primary',
      availableFor: ['all'],
      tags: [
        { label: 'Fixed Amount', icon: <Target className="w-3 h-3" />, color: 'green' as const },
        { label: 'Simple', icon: <Star className="w-3 h-3" />, color: 'blue' as const }
      ]
    },
    {
      id: 'point-multiplier',
      title: 'Point Multiplier',
      description: 'Increases the base earn rate by a specific factor.',
      example: 'Earn 3x points on all purchases made on Tuesdays.',
      icon: <Star className="w-5 h-5" />,
      color: 'secondary',
      availableFor: ['all'],
      tags: [
        { label: 'Multiplier', icon: <Target className="w-3 h-3" />, color: 'orange' as const },
        { label: 'Flexible', icon: <Settings className="w-3 h-3" />, color: 'teal' as const }
      ]
    },
    {
      id: 'tiered-thresholds',
      title: 'Tiered Thresholds',
      description: 'Allows setting multiple reward tiers within a single promotion.',
      example: 'Spend $50 get 100 points; spend $100 get 300 points; spend $200 get 800 points.',
      icon: <Layers className="w-5 h-5" />,
      color: 'primary',
      availableFor: ['transactional'],
      tags: [
        { label: 'Tiered', icon: <Layers className="w-3 h-3" />, color: 'custom-purple' as const },
        { label: 'Advanced', icon: <Settings className="w-3 h-3" />, color: 'indigo' as const }
      ]
    },
    {
      id: 'gamified-reward',
      title: 'Gamified Reward',
      description: 'Introduces a variable reward for completing an action.',
      example: 'Spin the Wheel after a purchase of $20 or more to win between 100 and 1,000 bonus points.',
      icon: <Gamepad2 className="w-5 h-5" />,
      color: 'tertiary',
      availableFor: ['transactional'],
      tags: [
        { label: 'Gamified', icon: <Gamepad2 className="w-3 h-3" />, color: 'custom-purple' as const },
        { label: 'Variable', icon: <Star className="w-3 h-3" />, color: 'indigo' as const }
      ]
    }
  ];

  const getAvailablePromotionTypes = () => {
    if (selectedTrigger === 'purchase') {
      return promotionTypes; // All types available for transactional
    } else {
      return promotionTypes.filter(type => type.availableFor.includes('all'));
    }
  };

  return (
    <div className="flex h-full">
      {/* Left Panel - Card Selection */}
      <div className="flex-1 p-6 space-y-6 flex flex-col items-start justify-start min-h-full">
        {/* Header */}
        <div className="space-y-2 w-full">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary] flex items-center justify-center">
              <Gift className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
            <h1 className="text-xl font-bold text-[--md-sys-color-on-surface]">
              Offer
            </h1>
              <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                Define the value proposition for the customer. Choose the core reward mechanic that best fits your promotion goals.
              </p>
          </div>
          </div>
        </div>

        {/* Promotion Type Selection */}
        <div className="space-y-4 w-full">
          <h2 className="text-lg text-[--md-sys-color-on-surface]">
            Promotion Type
          </h2>
          
          <div className="flex flex-wrap gap-4">
          {getAvailablePromotionTypes().map((type) => (
            <Card
              key={type.id}
              className={`w-72 p-3 rounded transition-all duration-200 cursor-pointer group overflow-visible ${
                promotionType === type.id 
                  ? 'border-3 !border-[--md-sys-color-primary] !bg-[--md-sys-color-surface-container] !ring-1 ring-[--md-sys-color-primary] shadow-lg' 
                  : 'border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
              }`}
              onClick={() => handlePromotionTypeChange(type.id)}
            >
              <div className="flex flex-col gap-2 h-full">
                {/* Header with Icon, Title, and Selection Indicator */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                      promotionType === type.id 
                        ? 'bg-[--md-sys-color-primary]' 
                        : 'bg-[--md-sys-color-primary-container] group-hover:bg-[--md-sys-color-primary]'
                    }`}>
                      <div className={`transition-colors duration-200 ${
                        promotionType === type.id 
                          ? 'text-white' 
                          : 'text-[--md-sys-color-primary] group-hover:text-white'
                      }`}>
                        {type.icon}
                      </div>
                    </div>
                    <h4 className={`text-sm font-bold leading-tight ${
                      promotionType === type.id 
                        ? 'text-[--md-sys-color-on-primary-container]' 
                        : 'text-[--md-sys-color-on-surface]'
                    }`}>
                      {type.title}
                    </h4>
                  </div>
                  {promotionType === type.id && (
                    <div className="flex items-center gap-1 text-[--md-sys-color-on-primary-container]">
                      <div className="w-1.5 h-1.5 rounded-full bg-[--md-sys-color-primary]"></div>
                      <span className="text-xs font-medium">Selected</span>
                    </div>
                  )}
                </div>
                
                {/* Description */}
                <div className="flex-1">
                  <p className={`text-xs leading-relaxed mb-2 ${
                    promotionType === type.id 
                      ? 'text-[--md-sys-color-on-primary-container]' 
                      : 'text-[--md-sys-color-on-surface-variant]'
                  }`}>
                    {type.description}
                  </p>
                  
                </div>

                {/* Tags - Compact with Icons - Aligned to bottom */}
                <div className="flex flex-wrap gap-1 mt-auto">
                  {type.tags.map((tag) => 
                    createIconChip(tag.label, tag.icon, tag.color)
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
      </div>

      {/* Right Panel - Configuration */}
      <div className="w-96 border-l border-[--md-sys-color-outline-variant] p-6 flex flex-col">
        {!promotionType ? (
          <div className="flex-1 flex">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-[--md-sys-color-surface-container] rounded-full flex items-center justify-center mx-auto">
                <Gift className="w-8 h-8 text-[--md-sys-color-on-surface-variant]" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface] mb-2">
                  Select Offer Type
                </h3>
                <p className="text-sm text-[--md-sys-color-on-surface-variant] max-w-xs">
                  Choose an offer type from the left panel to see configuration options and summary.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            {isLoadingRightSection ? (
        <div className="space-y-6">
        {/* Configuration Summary Skeleton */}
        <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 bg-gray-200 rounded-full animate-pulse"></div>
            <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
            <div className="ml-auto">
              <div className="w-2 h-2 bg-gray-200 rounded-full animate-pulse"></div>
            </div>
          </div>
          
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-gray-200">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gray-200 rounded-full animate-pulse"></div>
                  <div className="h-3 w-20 bg-gray-200 rounded animate-pulse"></div>
                </div>
                <div className="h-3 w-16 bg-gray-200 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>

        {/* Tips Section Skeleton */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="space-y-2 ml-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-gray-200 rounded-full animate-pulse mt-1.5"></div>
                <div className="h-3 w-full bg-gray-200 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
          ) : (
            <div className="flex-1 space-y-6">


            {/* Configuration Form */}
            <div className="space-y-4">
              {promotionType === 'bonus-points' && (
                <div className="space-y-4">
                  {/* Reset Button */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                      Bonus Points Configuration
                    </h3>
                    <button
                      onClick={resetBonusPoints}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
                      title="Reset bonus points settings"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset
                    </button>
                  </div>
                  <div className="space-y-2">
                    <TextField
                      id="bonus-points-amount"
                      label="Bonus Points Amount"
                      value={bonusPoints}
                      onChange={(e) => setBonusPoints(e.target.value)}
                      type="number"
                      placeholder="500"
                      prefix={<Star className="w-5 h-5" />}
                      className="w-full"
                    />
                    {bonusPoints && (
                      <div className="flex items-center gap-2 text-xs text-green-600">
                        <CheckCircle className="w-3 h-3" />
                        <span>Points configured: {bonusPoints}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-[--md-sys-color-surface-container] rounded-lg border-l-4 border-[--md-sys-color-primary]">
                    <div className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-[--md-sys-color-primary] mt-0.5" />
                      <p className="text-xs text-[--md-sys-color-on-surface-variant]">
                        <strong>Example:</strong> Get {bonusPoints || '500'} bonus points when you sign up for our newsletter.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {promotionType === 'point-multiplier' && (
                <div className="space-y-4">
                  {/* Reset Button */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                      Multiplier Configuration
                    </h3>
                    <button
                      onClick={resetPointMultiplier}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
                      title="Reset multiplier settings"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset
                    </button>
                  </div>
                  <div className="space-y-2">
                    <TextField
                      id="multiplier-factor"
                      label="Multiplier Factor"
                      value={multiplier}
                      onChange={(e) => setMultiplier(e.target.value)}
                      type="number"
                      placeholder="3"
                      prefix={<TrendingUp className="w-5 h-5" />}
                      className="w-full"
                    />
                    {multiplier && (
                      <div className="flex items-center gap-2 text-xs text-green-600">
                        <CheckCircle className="w-3 h-3" />
                        <span>Multiplier set: {multiplier}x</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-[--md-sys-color-surface-container] rounded-lg border-l-4 border-[--md-sys-color-primary]">
                    <div className="flex items-start gap-2">
                      <Zap className="w-4 h-4 text-[--md-sys-color-primary] mt-0.5" />
                      <p className="text-xs text-[--md-sys-color-on-surface-variant]">
                        <strong>Example:</strong> Earn {multiplier || '3'}x points on all purchases made on Tuesdays.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              

              {promotionType === 'tiered-thresholds' && (
                <div className="space-y-4">
                  {/* Reset Button */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                      Tiered Configuration
                    </h3>
                    <button
                      onClick={resetTieredThresholds}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
                      title="Reset tiered settings"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset
                    </button>
                  </div>
                  
                  <div className="space-y-2">
                    <TextField
                      id="tier-points"
                      label="Tier Points"
                      value={tierPoints}
                      onChange={(e) => setTierPoints(e.target.value)}
                      type="text"
                      placeholder="Enter tier points or thresholds"
                      prefix={<Coins className="w-5 h-5" />}
                      className="w-full"
                    />
                    {tierPoints && (
                      <div className="flex items-center gap-2 text-xs text-green-600">
                        <CheckCircle className="w-3 h-3" />
                        <span>Tier configuration: {tierPoints}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-3 bg-[--md-sys-color-surface-container] rounded-lg border-l-4 border-[--md-sys-color-primary]">
                    <div className="flex items-start gap-2">
                      <TrendingUp className="w-4 h-4 text-[--md-sys-color-primary] mt-0.5" />
                      <p className="text-xs text-[--md-sys-color-on-surface-variant]">
                        <strong>Example:</strong> Spend $50 get 100 points; spend $100 get 300 points; spend $200 get 800 points.
                      </p>
                    </div>
                  </div>
                </div>
              )}


              {promotionType === 'gamified-reward' && (
                <div className="space-y-4">
                  {/* Reset Button */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                      Gamification Configuration
                    </h3>
                    <button
                      onClick={resetGamifiedReward}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
                      title="Reset gamification settings"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset
                    </button>
                  </div>
                  <div className="p-3 bg-[--md-sys-color-surface-container] rounded-lg border-l-4 border-[--md-sys-color-primary]">
                    <div className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-[--md-sys-color-primary] mt-0.5" />
                      <p className="text-xs text-[--md-sys-color-on-surface-variant]">
                        <strong>Example:</strong> Spin the Wheel after a purchase of $20 or more to win between 100 and 1,000 bonus points.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[--md-sys-color-on-surface-variant]">
                    <Clock className="w-4 h-4" />
                    <span>Gamification settings will be available in the next step.</span>
                  </div>
                </div>
              )}
            </div>
            </div>
          )}

          {/* Enhanced Configuration Summary - Sticky to bottom - Only show when not loading */}
          {!isLoadingRightSection && (
          <div className="p-4 rounded-lg border border-[--md-sys-color-primary] shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                <Calculator className="w-3 h-3 text-white" />
              </div>
              <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">Summary</h4>
              <div className="ml-auto">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
            </div>
            
            <div className="space-y-3">
              {/* Promotion Type */}
              <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                    <Settings className="w-2 h-2 text-white" />
                  </div>
                  <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Promotion Type</span>
                </div>
                <span className="text-xs font-semibold text-[--md-sys-color-primary]">
                  {promotionTypes.find(t => t.id === promotionType)?.title || 'Not Selected'}
                </span>
              </div>

              {/* Dynamic Configuration Details */}
              {promotionType === 'bonus-points' && bonusPoints && (
                <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                      <Star className="w-2 h-2 text-white" />
                    </div>
                    <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Bonus Points</span>
                  </div>
                  <span className="text-xs font-semibold text-green-600">{bonusPoints} points</span>
                </div>
              )}

              {promotionType === 'point-multiplier' && multiplier && (
                <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                      <TrendingUp className="w-2 h-2 text-white" />
                    </div>
                    <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Multiplier Factor</span>
                  </div>
                  <span className="text-xs font-semibold text-blue-600">{multiplier}x</span>
                </div>
              )}

              {promotionType === 'tiered-thresholds' && tierPoints && (
                <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-purple-500 rounded-full flex items-center justify-center">
                      <Layers className="w-2 h-2 text-white" />
                    </div>
                    <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Tier Configuration</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold text-purple-600">{tierPoints}</span>
                    <CheckCircle className="w-3 h-3 text-green-500" />
                  </div>
                </div>
              )}

              {promotionType === 'gamified-reward' && (
                <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center">
                      <Gamepad2 className="w-2 h-2 text-white" />
                    </div>
                    <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Gamification</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold text-orange-600">Configured</span>
                    <CheckCircle className="w-3 h-3 text-green-500" />
                  </div>
                </div>
              )}
            </div>
          </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
};

export default TheOffer;