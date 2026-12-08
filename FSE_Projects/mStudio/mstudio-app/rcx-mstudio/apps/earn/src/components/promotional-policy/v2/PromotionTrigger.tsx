import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  TextField
} from '@lm-org/rds';
import {
  ShoppingCart,
  Heart,
  Calendar,
  Zap,
  Users,
  Download,
  Mail,
  UserPlus,
  Gift,
  Crown,
  RotateCcw,
  Star,
  Target,
  Award,
  DollarSign,
  ArrowRight,
  Clock
} from 'lucide-react';

interface PromotionTriggerProps {
  selectedTrigger: string;
  onTriggerChange: (trigger: string) => void;
  onNext: () => void;
}

const PromotionTrigger: React.FC<PromotionTriggerProps> = ({
  selectedTrigger,
  onTriggerChange,
  onNext
}) => {
  const [triggerType, setTriggerType] = useState<'transactional' | 'non-transactional' | 'lifecycle' | null>(null);
  const [useDefaultTrigger, setUseDefaultTrigger] = useState(true);
  const [customTriggerType, setCustomTriggerType] = useState<string | null>(null);
  const [quantityType, setQuantityType] = useState<string | null>(null);
  const [selectedObservationPeriod, setSelectedObservationPeriod] = useState<string | null>(null);
  const [selectedSensitivity, setSelectedSensitivity] = useState<string | null>(null);
  const [selectedConfidence, setSelectedConfidence] = useState<string | null>(null);
  const [selectedHorizon, setSelectedHorizon] = useState<string | null>(null);
  const [selectedTimeWindow, setSelectedTimeWindow] = useState<string | null>(null);
  const [selectedSequence, setSelectedSequence] = useState<string | null>(null);
  const [selectedFrequency, setSelectedFrequency] = useState<string | null>(null);
  const [selectedWindow, setSelectedWindow] = useState<string | null>(null);
  const [isLoadingTriggers, setIsLoadingTriggers] = useState(false);

  // Simulate loading when triggerType changes
  useEffect(() => {
    if (triggerType) {
      setIsLoadingTriggers(true);
      const timer = setTimeout(() => {
        setIsLoadingTriggers(false);
      }, 1000); // 1 second loading time

      return () => clearTimeout(timer);
    }
  }, [triggerType]);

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

  const triggerTypes = [
    {
      id: 'transactional',
      title: 'Transactional Trigger',
      subtitle: 'A Purchase',
      description: 'The promotion is triggered by a customer\'s purchase. This is the standard for most sales-focused offers.',
      icon: <ShoppingCart className="w-5 h-5" />,
      color: 'primary',
      availableSteps: 'All steps (2 through 7) are available',
      tags: [
        { label: 'Sales-focused', icon: <DollarSign className="w-3 h-3" />, color: 'green' as const },
        { label: 'Full Control', icon: <Target className="w-3 h-3" />, color: 'blue' as const }
      ],
      triggers: [
        {
          id: 'purchase',
          label: 'Purchase',
          description: 'Any purchase transaction',
          icon: <ShoppingCart className="w-4 h-4" />
        }
      ]
    },
    {
      id: 'non-transactional',
      title: 'Non-Transactional Trigger',
      subtitle: 'An Engagement',
      description: 'The promotion is triggered by a specific, non-purchase activity.',
      icon: <Heart className="w-5 h-5" />,
      color: 'secondary',
      availableSteps: 'Steps 2 (Conditions) and 6 (Locations) are hidden',
      tags: [
        { label: 'Engagement', icon: <Users className="w-3 h-3" />, color: 'teal' as const },
        { label: 'Simplified', icon: <Star className="w-3 h-3" />, color: 'orange' as const }
      ],
      triggers: [
        {
          id: 'profile-completion',
          label: 'Profile Completion',
          description: 'Complete your profile information',
          icon: <Users className="w-4 h-4" />
        },
        {
          id: 'app-download',
          label: 'App Download & Login',
          description: 'Download and login to our mobile app',
          icon: <Download className="w-4 h-4" />
        },
        {
          id: 'newsletter-signup',
          label: 'Newsletter Signup',
          description: 'Subscribe to our newsletter',
          icon: <Mail className="w-4 h-4" />
        },
        {
          id: 'refer-friend',
          label: 'Refer-a-Friend',
          description: 'Refer a friend to our platform',
          icon: <UserPlus className="w-4 h-4" />
        }
      ]
    },
    {
      id: 'lifecycle',
      title: 'Lifecycle Trigger',
      subtitle: 'A Milestone',
      description: 'The promotion is triggered automatically based on a key date or milestone in the customer\'s journey.',
      icon: <Calendar className="w-5 h-5" />,
      color: 'tertiary',
      availableSteps: 'Steps 2 (Conditions) and 6 (Locations) are hidden',
      tags: [
        { label: 'Automated', icon: <Award className="w-3 h-3" />, color: 'custom-purple' as const },
        { label: 'Personalized', icon: <Gift className="w-3 h-3" />, color: 'indigo' as const }
      ],
      triggers: [
        {
          id: 'birthday',
          label: 'Birthday',
          description: 'Customer\'s birthday celebration',
          icon: <Gift className="w-4 h-4" />
        },
        {
          id: 'anniversary',
          label: 'Anniversary',
          description: 'Customer\'s anniversary with us',
          icon: <Calendar className="w-4 h-4" />
        },
        {
          id: 'tier-upgrade',
          label: 'Tier Upgrade',
          description: 'Customer upgrades to a higher tier',
          icon: <Crown className="w-4 h-4" />
        },
        {
          id: 're-engagement',
          label: 'Re-engagement',
          description: 'We miss you - come back offer',
          icon: <RotateCcw className="w-4 h-4" />
        }
      ]
    }
  ];

  const handleTriggerTypeChange = (type: 'transactional' | 'non-transactional' | 'lifecycle') => {
    // If clicking on the same trigger type, reset to initial screen
    if (triggerType === type) {
      setTriggerType(null);
      onTriggerChange(''); // Reset selected trigger
    } else {
      setTriggerType(type);
      onTriggerChange(''); // Reset selected trigger when changing type
    }
  };

  const handleTriggerSelect = (triggerId: string) => {
    onTriggerChange(triggerId);
    // Automatically navigate to next step after trigger selection
    setTimeout(() => {
      onNext();
    }, 300); // Small delay to show selection state before navigation
  };

  const getTriggerTypeConfig = () => {
    return triggerType ? triggerTypes.find(type => type.id === triggerType) : null;
  };

  const currentConfig = getTriggerTypeConfig();

  return (
    <div className="p-6 space-y-6 flex flex-col items-center justify-start min-h-full w-full">
      {/* Header */}
      <div className="text-center space-y-2 w-full">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary] flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-[--md-sys-color-on-surface]">
            Promotion Trigger
          </h1>
        </div>
        <p className="text-sm text-[--md-sys-color-on-surface-variant] max-w-2xl mx-auto">
          Define the core event that will trigger the promotion. The selection made here determines which subsequent steps are available.
        </p>
      </div>

      {/* Trigger Type Selection */}
      <div className="space-y-4 w-full">
        
        {/* Default Trigger Type Switch - Always visible */}
        <div className="flex items-center justify-center">
          <div className="relative flex items-center bg-[--md-sys-color-surface-container] rounded-full p-1 border border-[--md-sys-color-outline-variant] overflow-hidden">
            {/* Animated background slider */}
            <div 
              className={`absolute top-1 bottom-1 rounded-full bg-[--md-sys-color-primary] transition-all duration-300 ease-in-out ${
                useDefaultTrigger ? 'left-1 w-[calc(50%-0.125rem)]' : 'left-[calc(50%+0.125rem)] w-[calc(48%-0.125rem)]'
              }`}
            />
            
            <button
              onClick={() => setUseDefaultTrigger(true)}
              className={`relative z-10 px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ease-in-out ${
                useDefaultTrigger
                  ? 'text-white'
                  : 'text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-on-surface]'
              }`}
            >
              Default Trigger
            </button>
            <button
              onClick={() => setUseDefaultTrigger(false)}
              className={`relative z-10 px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ease-in-out ${
                !useDefaultTrigger
                  ? 'text-white'
                  : 'text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-on-surface]'
              }`}
            >
              Custom Trigger
            </button>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-4 justify-center">
          {useDefaultTrigger && triggerTypes.map((type) => (
            <Card
              key={type.id}
              className={`w-80 p-4 rounded transition-all duration-200 cursor-pointer group overflow-visible ${
                triggerType === type.id 
                  ? '!border-5 !border-[--md-sys-color-primary] !bg-[--md-sys-color-surface] ring-[--md-sys-color-primary] shadow-lg' 
                  : 'border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
              }`}
              onClick={() => handleTriggerTypeChange(type.id as any)}
            >
              <div className="flex flex-col gap-3 h-full">
                {/* Header with Icon, Title, and Selection Indicator */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                      triggerType === type.id 
                        ? 'bg-[--md-sys-color-primary]' 
                        : 'bg-[--md-sys-color-primary-container] group-hover:bg-[--md-sys-color-primary]'
                    }`}>
                      <div className={`transition-colors duration-200 ${
                        triggerType === type.id 
                          ? 'text-white' 
                          : 'text-[--md-sys-color-primary] group-hover:text-white'
                      }`}>
                        {type.icon}
                      </div>
                    </div>
                  </div>
                  {triggerType === type.id && (
                    <div className="flex items-center gap-2 text-[--md-sys-color-on-primary-container]">
                      <div className="w-2 h-2 rounded-full bg-[--md-sys-color-primary]"></div>
                      <span className="text-xs font-medium">Selected</span>
                    </div>
                  )}
                </div>
                <h4 className={`text-base font-bold leading-tight ${
                      triggerType === type.id 
                        ? 'text-[--md-sys-color-on-primary-container]' 
                        : 'text-[--md-sys-color-on-surface]'
                    }`}>
                      {type.title}
                    </h4>
                <div className="flex items-start gap-3 flex-1">
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs leading-relaxed ${
                      triggerType === type.id 
                        ? 'text-[--md-sys-color-on-primary-container]' 
                        : 'text-[--md-sys-color-on-surface-variant]'
                    }`}>
                      {type.description}
                    </p>
                  </div>
                </div>

                {/* Tags - Compact with Icons - Aligned to bottom */}
                <div className="flex flex-wrap gap-1.5 mt-auto">
                  {type.tags.map((tag) => 
                    createIconChip(tag.label, tag.icon, tag.color)
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Available Triggers - Only show for default trigger types */}
      {useDefaultTrigger && triggerType && currentConfig && (
        <div className="space-y-4 w-full">
          <h2 className="text-lg text-[--md-sys-color-on-surface] text-center">
            Available Triggers
          </h2>
          
          {isLoadingTriggers ? (
            <div className="flex flex-wrap gap-4 justify-center">
              {[1, 2, 3, 4].map((index) => (
                <Card key={index} className="w-64 p-3 rounded border border-[--md-sys-color-outline-variant]">
                  <div className="flex flex-col gap-2 h-full">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-gray-200 rounded animate-pulse"></div>
                      <div className="h-4 bg-gray-200 rounded animate-pulse flex-1"></div>
                    </div>
                    <div className="h-3 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4"></div>
                    <div className="flex flex-wrap gap-1.5 mt-auto">
                      <div className="h-5 bg-gray-200 rounded-full animate-pulse w-16"></div>
                      <div className="h-5 bg-gray-200 rounded-full animate-pulse w-20"></div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-4 justify-center">
              {currentConfig.triggers.map((trigger) => (
              <Card
                key={trigger.id}
                className={`w-64 p-3 rounded transition-all duration-200 cursor-pointer group overflow-visible ${
                  selectedTrigger === trigger.id 
                    ? 'border-2 border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] ring-1 ring-[--md-sys-color-primary] shadow-md' 
                    : 'border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-sm'
                }`}
                onClick={() => handleTriggerSelect(trigger.id)}
              >
                <div className="flex flex-col gap-2 h-full">
                  {/* Header with Icon, Title, and Selection Indicator */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                        selectedTrigger === trigger.id 
                          ? 'bg-[--md-sys-color-primary]' 
                          : 'bg-[--md-sys-color-primary-container] group-hover:bg-[--md-sys-color-primary]'
                      }`}>
                        <div className={`transition-colors duration-200 ${
                          selectedTrigger === trigger.id 
                            ? 'text-white' 
                            : 'text-[--md-sys-color-primary] group-hover:text-white'
                        }`}>
                          {trigger.icon}
                        </div>
                      </div>
                      <h4 className={`text-sm font-bold leading-tight ${
                        selectedTrigger === trigger.id 
                          ? 'text-[--md-sys-color-on-primary-container]' 
                          : 'text-[--md-sys-color-on-surface]'
                      }`}>
                        {trigger.label}
                      </h4>
                    </div>
                    {selectedTrigger === trigger.id && (
                      <div className="flex items-center gap-1 text-[--md-sys-color-on-primary-container]">
                        <div className="w-1.5 h-1.5 rounded-full bg-[--md-sys-color-primary]"></div>
                        <span className="text-xs font-medium">Selected</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-start gap-2 flex-1">
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs leading-relaxed ${
                        selectedTrigger === trigger.id 
                          ? 'text-[--md-sys-color-on-primary-container]' 
                          : 'text-[--md-sys-color-on-surface-variant]'
                      }`}>
                        {trigger.description}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
            </div>
          )}
        </div>
      )}

      {/* Custom Trigger Configuration */}
      {!useDefaultTrigger && (
        <div className="space-y-4 w-full !mt-2">

          {/* Custom Trigger Configuration Form */}
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Custom Trigger Configuration */}
            <div className="space-y-4">
              <h1 className="text-2xl font-bold text-[--md-sys-color-on-surface] text-center">TBD </h1>
              <p className="text-sm text-[--md-sys-color-on-surface-variant] !mb-6 !mt-1 text-center">
                Note: Added this placeholder functionality to show a custom trigger configuration.
              </p>
              <div className="grid grid-cols-4 gap-3">
                <Card
                  className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-300 group ${
                    customTriggerType === 'behavioral'
                      ? '!border-[--md-sys-color-primary] !bg-[--md-sys-color-surface] !from-[--md-sys-color-primary-container] !to-[--md-sys-color-primary-container-low] shadow-lg shadow-[--md-sys-color-primary]/20'
                      : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md hover:shadow-[--md-sys-color-primary]/10'
                  }`}
                  onClick={() => setCustomTriggerType('behavioral')}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                        customTriggerType === 'behavioral'
                          ? 'bg-[--md-sys-color-primary] shadow-lg'
                          : 'bg-[--md-sys-color-surface-container] group-hover:bg-[--md-sys-color-primary-container-low]'
                      }`}>
                        <Target className={`w-4 h-4 transition-colors duration-300 ${
                          customTriggerType === 'behavioral' 
                            ? 'text-white' 
                            : 'text-[--md-sys-color-on-surface-variant] group-hover:text-[--md-sys-color-primary]'
                        }`} />
                      </div>
                      <span className={`text-sm font-semibold transition-colors duration-300 ${
                        customTriggerType === 'behavioral' 
                          ? 'text-[--md-sys-color-primary]' 
                          : 'text-[--md-sys-color-on-surface] group-hover:text-[--md-sys-color-primary]'
                      }`}>Behavioral</span>
                    </div>
                    <p className={`text-xs transition-colors duration-300 leading-tight ${
                      customTriggerType === 'behavioral' 
                        ? 'text-[--md-sys-color-primary]' 
                        : 'text-[--md-sys-color-on-surface-variant]'
                    }`}>
                      Customer behavior patterns
                    </p>
                  </div>
                </Card>
                <Card
                  className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-300 group ${
                    customTriggerType === 'predictive'
                      ? '!border-[--md-sys-color-primary] !bg-[--md-sys-color-surface] !from-[--md-sys-color-primary-container] !to-[--md-sys-color-primary-container-low] shadow-lg shadow-[--md-sys-color-primary]/20'
                      : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md hover:shadow-[--md-sys-color-primary]/10'
                  }`}
                  onClick={() => setCustomTriggerType('predictive')}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                        customTriggerType === 'predictive'
                          ? 'bg-[--md-sys-color-primary] shadow-lg'
                          : 'bg-[--md-sys-color-surface-container] group-hover:bg-[--md-sys-color-primary-container-low]'
                      }`}>
                        <Zap className={`w-4 h-4 transition-colors duration-300 ${
                          customTriggerType === 'predictive' 
                            ? 'text-white' 
                            : 'text-[--md-sys-color-on-surface-variant] group-hover:text-[--md-sys-color-primary]'
                        }`} />
                      </div>
                      <span className={`text-sm font-semibold transition-colors duration-300 ${
                        customTriggerType === 'predictive' 
                          ? 'text-[--md-sys-color-primary]' 
                          : 'text-[--md-sys-color-on-surface] group-hover:text-[--md-sys-color-primary]'
                      }`}>Predictive</span>
                    </div>
                    <p className={`text-xs transition-colors duration-300 leading-tight ${
                      customTriggerType === 'predictive' 
                        ? 'text-[--md-sys-color-primary]' 
                        : 'text-[--md-sys-color-on-surface-variant]'
                    }`}>
                      AI-powered insights
                    </p>
                  </div>
                </Card>
                <Card
                  className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-300 group ${
                    customTriggerType === 'cross-channel'
                      ? '!border-[--md-sys-color-primary] !bg-[--md-sys-color-surface] !from-[--md-sys-color-primary-container] !to-[--md-sys-color-primary-container-low] shadow-lg shadow-[--md-sys-color-primary]/20'
                      : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md hover:shadow-[--md-sys-color-primary]/10'
                  }`}
                  onClick={() => setCustomTriggerType('cross-channel')}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                        customTriggerType === 'cross-channel'
                          ? 'bg-[--md-sys-color-primary] shadow-lg'
                          : 'bg-[--md-sys-color-surface-container] group-hover:bg-[--md-sys-color-primary-container-low]'
                      }`}>
                        <Users className={`w-4 h-4 transition-colors duration-300 ${
                          customTriggerType === 'cross-channel' 
                            ? 'text-white' 
                            : 'text-[--md-sys-color-on-surface-variant] group-hover:text-[--md-sys-color-primary]'
                        }`} />
                      </div>
                      <span className={`text-sm font-semibold transition-colors duration-300 ${
                        customTriggerType === 'cross-channel' 
                          ? 'text-[--md-sys-color-primary]' 
                          : 'text-[--md-sys-color-on-surface] group-hover:text-[--md-sys-color-primary]'
                      }`}>Cross-Channel</span>
                    </div>
                    <p className={`text-xs transition-colors duration-300 leading-tight ${
                      customTriggerType === 'cross-channel' 
                        ? 'text-[--md-sys-color-primary]' 
                        : 'text-[--md-sys-color-on-surface-variant]'
                    }`}>
                      Multi-touchpoint triggers
                    </p>
                  </div>
                </Card>
                <Card
                  className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-300 group ${
                    customTriggerType === 'advanced-timing'
                      ? '!border-[--md-sys-color-primary] !bg-[--md-sys-color-surface] !from-[--md-sys-color-primary-container] !to-[--md-sys-color-primary-container-low] shadow-lg shadow-[--md-sys-color-primary]/20'
                      : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md hover:shadow-[--md-sys-color-primary]/10'
                  }`}
                  onClick={() => setCustomTriggerType('advanced-timing')}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                        customTriggerType === 'advanced-timing'
                          ? 'bg-[--md-sys-color-primary] shadow-lg'
                          : 'bg-[--md-sys-color-surface-container] group-hover:bg-[--md-sys-color-primary-container-low]'
                      }`}>
                        <Clock className={`w-4 h-4 transition-colors duration-300 ${
                          customTriggerType === 'advanced-timing' 
                            ? 'text-white' 
                            : 'text-[--md-sys-color-on-surface-variant] group-hover:text-[--md-sys-color-primary]'
                        }`} />
                      </div>
                      <span className={`text-sm font-semibold transition-colors duration-300 ${
                        customTriggerType === 'advanced-timing' 
                          ? 'text-[--md-sys-color-primary]' 
                          : 'text-[--md-sys-color-on-surface] group-hover:text-[--md-sys-color-primary]'
                      }`}>Advanced Timing</span>
                    </div>
                    <p className={`text-xs transition-colors duration-300 leading-tight ${
                      customTriggerType === 'advanced-timing' 
                        ? 'text-[--md-sys-color-primary]' 
                        : 'text-[--md-sys-color-on-surface-variant]'
                    }`}>
                      Sophisticated scheduling
                    </p>
                  </div>
                </Card>
              </div>
            </div>

            {/* Dynamic Configuration Based on Selection */}
            {customTriggerType === 'behavioral' && (
              <div className="space-y-6 p-6 !bg-[--md-sys-color-surface] rounded-xl border border-[--md-sys-color-primary]/20">
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                    <Target className="w-4 h-4 text-[--md-sys-color-primary]" />
                    Behavioral Trigger Setup
                  </h4>
                  
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                        <Users className="w-4 h-4 text-[--md-sys-color-primary]" />
                        Behavior Pattern
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'browsing-abandonment'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('browsing-abandonment')}
                        >
                          Browse Abandonment
                        </button>
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'frequent-visitor'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('frequent-visitor')}
                        >
                          Frequent Visitor
                        </button>
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'seasonal-shopper'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('seasonal-shopper')}
                        >
                          Seasonal Shopper
                        </button>
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'price-sensitive'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('price-sensitive')}
                        >
                          Price Sensitive
                        </button>
                      </div>
                    </div>

                    {quantityType && (
                      <div className="space-y-6 pt-4 border-t border-[--md-sys-color-outline-variant]/30">
                        <div className="space-y-4">
                          <label className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[--md-sys-color-primary]" />
                            Observation Period
                          </label>
                          <div className="grid grid-cols-3 gap-3">
                            <Card 
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                selectedObservationPeriod === '7-days'
                                  ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                  : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                              }`}
                              onClick={() => setSelectedObservationPeriod('7-days')}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                  selectedObservationPeriod === '7-days'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                    : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                }`}>
                                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                    selectedObservationPeriod === '7-days'
                                      ? 'bg-white'
                                      : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                  }`}></div>
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">7 days</h4>
                                  <p className="text-xs text-[--md-sys-color-on-surface-variant]">Short term</p>
                                </div>
                              </div>
                            </Card>
                            <Card 
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                selectedObservationPeriod === '30-days'
                                  ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                  : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                              }`}
                              onClick={() => setSelectedObservationPeriod('30-days')}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                  selectedObservationPeriod === '30-days'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                    : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                }`}>
                                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                    selectedObservationPeriod === '30-days'
                                      ? 'bg-white'
                                      : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                  }`}></div>
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">30 days</h4>
                                  <p className="text-xs text-[--md-sys-color-on-surface-variant]">Medium term</p>
                                </div>
                              </div>
                            </Card>
                            <Card 
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                selectedObservationPeriod === '90-days'
                                  ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                  : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                              }`}
                              onClick={() => setSelectedObservationPeriod('90-days')}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                  selectedObservationPeriod === '90-days'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                    : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                }`}>
                                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                    selectedObservationPeriod === '90-days'
                                      ? 'bg-white'
                                      : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                  }`}></div>
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">90 days</h4>
                                  <p className="text-xs text-[--md-sys-color-on-surface-variant]">Long term</p>
                                </div>
                              </div>
                            </Card>
                          </div>
                        </div>

                        {selectedObservationPeriod && (
                          <div className="space-y-4">
                            <label className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                              <Target className="w-4 h-4 text-[--md-sys-color-primary]" />
                              Trigger Sensitivity
                            </label>
                            <div className="grid grid-cols-3 gap-3">
                              <Card 
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                  selectedSensitivity === 'low'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                    : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                                }`}
                                onClick={() => setSelectedSensitivity('low')}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                    selectedSensitivity === 'low'
                                      ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                      : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                  }`}>
                                    <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                      selectedSensitivity === 'low'
                                        ? 'bg-white'
                                        : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                    }`}></div>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">Low</h4>
                                    <p className="text-xs text-[--md-sys-color-on-surface-variant]">1-2x behavior</p>
                                  </div>
                                </div>
                              </Card>
                              <Card 
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                  selectedSensitivity === 'medium'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                    : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                                }`}
                                onClick={() => setSelectedSensitivity('medium')}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                    selectedSensitivity === 'medium'
                                      ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                      : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                  }`}>
                                    <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                      selectedSensitivity === 'medium'
                                        ? 'bg-white'
                                        : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                    }`}></div>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">Medium</h4>
                                    <p className="text-xs text-[--md-sys-color-on-surface-variant]">3-5x behavior</p>
                                  </div>
                                </div>
                              </Card>
                              <Card 
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                  selectedSensitivity === 'high'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                    : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                                }`}
                                onClick={() => setSelectedSensitivity('high')}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                    selectedSensitivity === 'high'
                                      ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                      : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                  }`}>
                                    <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                      selectedSensitivity === 'high'
                                        ? 'bg-white'
                                        : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                    }`}></div>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">High</h4>
                                    <p className="text-xs text-[--md-sys-color-on-surface-variant]">5x+ behavior</p>
                                  </div>
                                </div>
                              </Card>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {customTriggerType === 'predictive' && (
              <div className="space-y-6 p-6 !bg-[--md-sys-color-surface] rounded-xl border border-[--md-sys-color-primary]/20">
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                    <Zap className="w-4 h-4 text-[--md-sys-color-primary]" />
                    Predictive Trigger Setup
                  </h4>
                  
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                        <Star className="w-4 h-4 text-[--md-sys-color-primary]" />
                        Prediction Model
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'churn-risk'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('churn-risk')}
                        >
                          Churn Risk
                        </button>
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'high-value-potential'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('high-value-potential')}
                        >
                          High Value Potential
                        </button>
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'purchase-intent'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('purchase-intent')}
                        >
                          Purchase Intent
                        </button>
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'loyalty-decay'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('loyalty-decay')}
                        >
                          Loyalty Decay
                        </button>
                      </div>
                    </div>

                    {quantityType && (
                      <div className="space-y-6 pt-4 border-t border-[--md-sys-color-outline-variant]/30">
                        <div className="space-y-4">
                          <label className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                            <Target className="w-4 h-4 text-[--md-sys-color-primary]" />
                            Confidence Level
                          </label>
                          <div className="grid grid-cols-3 gap-3">
                            <Card 
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                selectedConfidence === 'low'
                                  ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                  : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                              }`}
                              onClick={() => setSelectedConfidence('low')}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                  selectedConfidence === 'low'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                    : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                }`}>
                                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                    selectedConfidence === 'low'
                                      ? 'bg-white'
                                      : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                  }`}></div>
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">Low</h4>
                                  <p className="text-xs text-[--md-sys-color-on-surface-variant]">60-70%</p>
                                </div>
                              </div>
                            </Card>
                            <Card 
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                selectedConfidence === 'medium'
                                  ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                  : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                              }`}
                              onClick={() => setSelectedConfidence('medium')}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                  selectedConfidence === 'medium'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                    : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                }`}>
                                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                    selectedConfidence === 'medium'
                                      ? 'bg-white'
                                      : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                  }`}></div>
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">Medium</h4>
                                  <p className="text-xs text-[--md-sys-color-on-surface-variant]">70-85%</p>
                                </div>
                              </div>
                            </Card>
                            <Card 
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                selectedConfidence === 'high'
                                  ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                  : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                              }`}
                              onClick={() => setSelectedConfidence('high')}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                  selectedConfidence === 'high'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                    : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                }`}>
                                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                    selectedConfidence === 'high'
                                      ? 'bg-white'
                                      : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                  }`}></div>
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">High</h4>
                                  <p className="text-xs text-[--md-sys-color-on-surface-variant]">85%+</p>
                                </div>
                              </div>
                            </Card>
                          </div>
                        </div>

                        {selectedConfidence && (
                          <div className="space-y-4">
                            <label className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                              <Clock className="w-4 h-4 text-[--md-sys-color-primary]" />
                              Prediction Horizon
                            </label>
                            <div className="grid grid-cols-3 gap-3">
                              <Card 
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                  selectedHorizon === '7-days'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                    : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                                }`}
                                onClick={() => setSelectedHorizon('7-days')}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                    selectedHorizon === '7-days'
                                      ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                      : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                  }`}>
                                    <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                      selectedHorizon === '7-days'
                                        ? 'bg-white'
                                        : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                    }`}></div>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">7 days</h4>
                                    <p className="text-xs text-[--md-sys-color-on-surface-variant]">Short term</p>
                                  </div>
                                </div>
                              </Card>
                              <Card 
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                  selectedHorizon === '14-days'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                    : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                                }`}
                                onClick={() => setSelectedHorizon('14-days')}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                    selectedHorizon === '14-days'
                                      ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                      : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                  }`}>
                                    <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                      selectedHorizon === '14-days'
                                        ? 'bg-white'
                                        : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                    }`}></div>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">14 days</h4>
                                    <p className="text-xs text-[--md-sys-color-on-surface-variant]">Medium term</p>
                                  </div>
                                </div>
                              </Card>
                              <Card 
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                  selectedHorizon === '30-days'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                    : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                                }`}
                                onClick={() => setSelectedHorizon('30-days')}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                    selectedHorizon === '30-days'
                                      ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                      : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                  }`}>
                                    <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                      selectedHorizon === '30-days'
                                        ? 'bg-white'
                                        : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                    }`}></div>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">30 days</h4>
                                    <p className="text-xs text-[--md-sys-color-on-surface-variant]">Long term</p>
                                  </div>
                                </div>
                              </Card>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {customTriggerType === 'cross-channel' && (
              <div className="space-y-6 p-6 !bg-[--md-sys-color-surface] rounded-xl border border-[--md-sys-color-primary]/20">
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                    <Users className="w-4 h-4 text-[--md-sys-color-primary]" />
                    Cross-Channel Trigger Setup
                  </h4>
                  
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                        <ShoppingCart className="w-4 h-4 text-[--md-sys-color-primary]" />
                        Channel Combination
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'online-to-store'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('online-to-store')}
                        >
                          Online → Store
                        </button>
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'app-to-web'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('app-to-web')}
                        >
                          App → Web
                        </button>
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'social-to-purchase'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('social-to-purchase')}
                        >
                          Social → Purchase
                        </button>
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'email-to-app'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('email-to-app')}
                        >
                          Email → App
                        </button>
                      </div>
                    </div>

                    {quantityType && (
                      <div className="space-y-6 pt-4 border-t border-[--md-sys-color-outline-variant]/30">
                        <div className="space-y-4">
                          <label className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[--md-sys-color-primary]" />
                            Journey Time Window
                          </label>
                          <div className="grid grid-cols-3 gap-3">
                            <Card 
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                selectedTimeWindow === '24-hours'
                                  ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                  : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                              }`}
                              onClick={() => setSelectedTimeWindow('24-hours')}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                  selectedTimeWindow === '24-hours'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                    : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                }`}>
                                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                    selectedTimeWindow === '24-hours'
                                      ? 'bg-white'
                                      : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                  }`}></div>
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">24 hours</h4>
                                  <p className="text-xs text-[--md-sys-color-on-surface-variant]">Quick journey</p>
                                </div>
                              </div>
                            </Card>
                            <Card 
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                selectedTimeWindow === '48-hours'
                                  ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                  : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                              }`}
                              onClick={() => setSelectedTimeWindow('48-hours')}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                  selectedTimeWindow === '48-hours'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                    : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                }`}>
                                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                    selectedTimeWindow === '48-hours'
                                      ? 'bg-white'
                                      : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                  }`}></div>
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">48 hours</h4>
                                  <p className="text-xs text-[--md-sys-color-on-surface-variant]">Standard journey</p>
                                </div>
                              </div>
                            </Card>
                            <Card 
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                selectedTimeWindow === '7-days'
                                  ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                  : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                              }`}
                              onClick={() => setSelectedTimeWindow('7-days')}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                  selectedTimeWindow === '7-days'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                    : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                }`}>
                                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                    selectedTimeWindow === '7-days'
                                      ? 'bg-white'
                                      : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                  }`}></div>
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">7 days</h4>
                                  <p className="text-xs text-[--md-sys-color-on-surface-variant]">Extended journey</p>
                                </div>
                              </div>
                            </Card>
                          </div>
                        </div>

                        {selectedTimeWindow && (
                          <div className="space-y-4">
                            <label className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                              <Target className="w-4 h-4 text-[--md-sys-color-primary]" />
                              Interaction Sequence
                            </label>
                            <div className="grid grid-cols-3 gap-3">
                              <Card 
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                  selectedSequence === '2-steps'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                    : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                                }`}
                                onClick={() => setSelectedSequence('2-steps')}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                    selectedSequence === '2-steps'
                                      ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                      : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                  }`}>
                                    <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                      selectedSequence === '2-steps'
                                        ? 'bg-white'
                                        : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                    }`}></div>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">2 steps</h4>
                                    <p className="text-xs text-[--md-sys-color-on-surface-variant]">Simple flow</p>
                                  </div>
                                </div>
                              </Card>
                              <Card 
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                  selectedSequence === '3-steps'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                    : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                                }`}
                                onClick={() => setSelectedSequence('3-steps')}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                    selectedSequence === '3-steps'
                                      ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                      : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                  }`}>
                                    <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                      selectedSequence === '3-steps'
                                        ? 'bg-white'
                                        : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                    }`}></div>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">3 steps</h4>
                                    <p className="text-xs text-[--md-sys-color-on-surface-variant]">Standard flow</p>
                                  </div>
                                </div>
                              </Card>
                              <Card 
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                  selectedSequence === '4-plus-steps'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                    : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                                }`}
                                onClick={() => setSelectedSequence('4-plus-steps')}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                    selectedSequence === '4-plus-steps'
                                      ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                      : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                  }`}>
                                    <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                      selectedSequence === '4-plus-steps'
                                        ? 'bg-white'
                                        : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                    }`}></div>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">4+ steps</h4>
                                    <p className="text-xs text-[--md-sys-color-on-surface-variant]">Complex flow</p>
                                  </div>
                                </div>
                              </Card>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {customTriggerType === 'advanced-timing' && (
              <div className="space-y-6 p-6 !bg-[--md-sys-color-surface] rounded-xl border border-[--md-sys-color-primary]/20">
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[--md-sys-color-primary]" />
                    Advanced Timing Setup
                  </h4>
                  
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[--md-sys-color-primary]" />
                        Timing Pattern
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'recurring-weekly'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('recurring-weekly')}
                        >
                          Recurring Weekly
                        </button>
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'time-based-sequence'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('time-based-sequence')}
                        >
                          Time Sequence
                        </button>
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'event-driven'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('event-driven')}
                        >
                          Event Driven
                        </button>
                        <button 
                          className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all duration-300 ${
                            quantityType === 'conditional-timing'
                              ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary] text-white shadow-lg shadow-[--md-sys-color-primary]/20'
                              : 'border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] hover:border-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low]'
                          }`}
                          onClick={() => setQuantityType('conditional-timing')}
                        >
                          Conditional Timing
                        </button>
                      </div>
                    </div>

                    {quantityType && (
                      <div className="space-y-6 pt-4 border-t border-[--md-sys-color-outline-variant]/30">
                        <div className="space-y-4">
                          <label className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[--md-sys-color-primary]" />
                            Trigger Frequency
                          </label>
                          <div className="grid grid-cols-3 gap-3">
                            <Card 
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                selectedFrequency === 'daily'
                                  ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                  : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                              }`}
                              onClick={() => setSelectedFrequency('daily')}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                  selectedFrequency === 'daily'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                    : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                }`}>
                                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                    selectedFrequency === 'daily'
                                      ? 'bg-white'
                                      : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                  }`}></div>
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">Daily</h4>
                                  <p className="text-xs text-[--md-sys-color-on-surface-variant]">Every day</p>
                                </div>
                              </div>
                            </Card>
                            <Card 
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                selectedFrequency === 'weekly'
                                  ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                  : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                              }`}
                              onClick={() => setSelectedFrequency('weekly')}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                  selectedFrequency === 'weekly'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                    : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                }`}>
                                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                    selectedFrequency === 'weekly'
                                      ? 'bg-white'
                                      : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                  }`}></div>
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">Weekly</h4>
                                  <p className="text-xs text-[--md-sys-color-on-surface-variant]">Every week</p>
                                </div>
                              </div>
                            </Card>
                            <Card 
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                selectedFrequency === 'monthly'
                                  ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                  : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                              }`}
                              onClick={() => setSelectedFrequency('monthly')}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                  selectedFrequency === 'monthly'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                    : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                }`}>
                                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                    selectedFrequency === 'monthly'
                                      ? 'bg-white'
                                      : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                  }`}></div>
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">Monthly</h4>
                                  <p className="text-xs text-[--md-sys-color-on-surface-variant]">Every month</p>
                                </div>
                              </div>
                            </Card>
                          </div>
                        </div>

                        {selectedFrequency && (
                          <div className="space-y-4">
                            <label className="text-sm font-semibold text-[--md-sys-color-on-surface] flex items-center gap-2">
                              <Star className="w-4 h-4 text-[--md-sys-color-primary]" />
                              Time Window
                            </label>
                            <div className="grid grid-cols-3 gap-3">
                              <Card 
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                  selectedWindow === '2-hours'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                    : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                                }`}
                                onClick={() => setSelectedWindow('2-hours')}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                    selectedWindow === '2-hours'
                                      ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                      : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                  }`}>
                                    <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                      selectedWindow === '2-hours'
                                        ? 'bg-white'
                                        : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                    }`}></div>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">2 hours</h4>
                                    <p className="text-xs text-[--md-sys-color-on-surface-variant]">Short window</p>
                                  </div>
                                </div>
                              </Card>
                              <Card 
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                  selectedWindow === '24-hours'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                    : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                                }`}
                                onClick={() => setSelectedWindow('24-hours')}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                    selectedWindow === '24-hours'
                                      ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                      : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                  }`}>
                                    <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                      selectedWindow === '24-hours'
                                        ? 'bg-white'
                                        : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                    }`}></div>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">24 hours</h4>
                                    <p className="text-xs text-[--md-sys-color-on-surface-variant]">Full day</p>
                                  </div>
                                </div>
                              </Card>
                              <Card 
                                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                                  selectedWindow === '7-days'
                                    ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary-container-low] shadow-md'
                                    : 'border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
                                }`}
                                onClick={() => setSelectedWindow('7-days')}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                                    selectedWindow === '7-days'
                                      ? 'border-[--md-sys-color-primary] bg-[--md-sys-color-primary]'
                                      : 'border-[--md-sys-color-outline-variant] group-hover:border-[--md-sys-color-primary]'
                                  }`}>
                                    <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                      selectedWindow === '7-days'
                                        ? 'bg-white'
                                        : 'bg-transparent group-hover:bg-[--md-sys-color-primary]'
                                    }`}></div>
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">7 days</h4>
                                    <p className="text-xs text-[--md-sys-color-on-surface-variant]">Full week</p>
                                  </div>
                                </div>
                              </Card>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}


            {/* Continue Button - Disabled for WIP */}
            {customTriggerType && (() => {
              // Check if all required selections are made based on trigger type
              const isComplete = (() => {
                switch (customTriggerType) {
                  case 'behavioral':
                    return quantityType && selectedObservationPeriod && selectedSensitivity;
                  case 'predictive':
                    return quantityType && selectedConfidence && selectedHorizon;
                  case 'cross-channel':
                    return quantityType && selectedTimeWindow && selectedSequence;
                  case 'advanced-timing':
                    return quantityType && selectedFrequency && selectedWindow;
                  default:
                    return false;
                }
              })();

              return isComplete && (
                <div className="flex justify-center pt-6">
                  <Button 
                    disabled
                    startIcon={<ArrowRight className="w-5 h-5" />}
                    className="px-8 py-3 bg-gray-400 text-white font-semibold rounded-xl cursor-not-allowed opacity-60"
                  >
                    WIP - Coming Soon
                  </Button>
                </div>
              );
            })()}
          </div>
        </div>
      )}

    </div>
  );
};

export default PromotionTrigger;
