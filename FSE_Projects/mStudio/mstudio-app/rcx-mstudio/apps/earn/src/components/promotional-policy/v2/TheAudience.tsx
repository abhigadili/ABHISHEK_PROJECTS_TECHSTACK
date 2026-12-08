import React, { useState, useEffect } from 'react';
import { Card } from '@lm-org/rds';
import {
  Crown,
  Star,
  TrendingUp,
  CheckCircle,
  User,
  UserX,
  Clock,
  Award,
  Gem,
  Shield,
  Users,
  RotateCcw,
  Calculator,
  Settings
} from 'lucide-react';

interface TheAudienceProps {}

const TheAudience: React.FC<TheAudienceProps> = () => {
  const [selectedMemberStatuses, setSelectedMemberStatuses] = useState<string[]>([]);
  const [selectedTierLevels, setSelectedTierLevels] = useState<string[]>([]);
  const [isLoadingRightSection, setIsLoadingRightSection] = useState(false);

  // Simulate loading when selections change
  useEffect(() => {
    if (selectedMemberStatuses.length > 0 || selectedTierLevels.length > 0) {
      setIsLoadingRightSection(true);
      const timer = setTimeout(() => {
        setIsLoadingRightSection(false);
      }, 800); // 800ms loading time

      return () => clearTimeout(timer);
    }
  }, [selectedMemberStatuses, selectedTierLevels]);

  // Reset functions for audience selections
  const resetMemberStatuses = () => {
    setSelectedMemberStatuses([]);
  };

  const resetTierLevels = () => {
    setSelectedTierLevels([]);
  };


  const memberStatuses = [
    {
      id: 'active',
      name: 'Active',
      description: 'Currently active members',
      icon: <CheckCircle className="w-4 h-4" />,
      color: 'bg-green-100 text-green-600 border-green-600',
      count: '45,230'
    },
    {
      id: 'anonymous',
      name: 'Anonymous',
      description: 'Anonymous visitors',
      icon: <User className="w-4 h-4" />,
      color: 'bg-blue-100 text-blue-600 border-blue-600',
      count: '12,500'
    },
    {
      id: 'inactive',
      name: 'Inactive',
      description: 'Inactive members',
      icon: <UserX className="w-4 h-4" />,
      color: 'bg-gray-100 text-gray-600 border-gray-600',
      count: '8,900'
    },
    {
      id: 'pending',
      name: 'Pending',
      description: 'Pending approval',
      icon: <Clock className="w-4 h-4" />,
      color: 'bg-orange-100 text-orange-600 border-orange-600',
      count: '1,200'
    }
  ];

  const tierLevels = [
    // Group A Tiers
    {
      id: 'group-a-bronze',
      name: 'Bronze',
      level: 'Level 1',
      icon: <Award className="w-4 h-4" />,
      color: 'bg-amber-100 text-amber-600 border-amber-600',
      count: '30,000',
      points: '0-999',
      group: 'Group A'
    },
    {
      id: 'group-a-silver',
      name: 'Silver',
      level: 'Level 2',
      icon: <Award className="w-4 h-4" />,
      color: 'bg-gray-100 text-gray-600 border-gray-600',
      count: '20,000',
      points: '1,000-4,999',
      group: 'Group A'
    },
    {
      id: 'group-a-gold',
      name: 'Gold',
      level: 'Level 3',
      icon: <Crown className="w-4 h-4" />,
      color: 'bg-yellow-100 text-yellow-600 border-yellow-600',
      count: '8,000',
      points: '5,000-9,999',
      group: 'Group A'
    },
    // Group B Tiers
    {
      id: 'group-b-starter',
      name: 'Starter',
      level: 'Level 1',
      icon: <Star className="w-4 h-4" />,
      color: 'bg-green-100 text-green-600 border-green-600',
      count: '35,000',
      points: '0-1,499',
      group: 'Group B'
    },
    {
      id: 'group-b-advanced',
      name: 'Advanced',
      level: 'Level 2',
      icon: <TrendingUp className="w-4 h-4" />,
      color: 'bg-orange-100 text-orange-600 border-orange-600',
      count: '18,000',
      points: '1,500-4,999',
      group: 'Group B'
    },
    {
      id: 'group-b-expert',
      name: 'Expert',
      level: 'Level 3',
      icon: <Crown className="w-4 h-4" />,
      color: 'bg-red-100 text-red-600 border-red-600',
      count: '7,000',
      points: '5,000-14,999',
      group: 'Group B'
    },
    {
      id: 'group-b-master',
      name: 'Master',
      level: 'Level 4',
      icon: <Gem className="w-4 h-4" />,
      color: 'bg-indigo-100 text-indigo-600 border-indigo-600',
      count: '2,000',
      points: '15,000-29,999',
      group: 'Group B'
    }
  ];


  const handleMemberStatusToggle = (statusId: string) => {
    setSelectedMemberStatuses(prev => 
      prev.includes(statusId) 
        ? prev.filter(id => id !== statusId)
        : [...prev, statusId]
    );
  };

  const handleTierLevelToggle = (tierId: string) => {
    setSelectedTierLevels(prev => 
      prev.includes(tierId) 
        ? prev.filter(id => id !== tierId)
        : [...prev, tierId]
    );
  };




  return (
    <div className="flex h-full">
      {/* Left Panel - Main Content */}
      <div className="flex-1 p-6 space-y-6">
        {/* Header */}
        <div className="space-y-2 w-full">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary] flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
            <h1 className="text-xl font-bold text-[--md-sys-color-on-surface]">
                Audience
            </h1>
              <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                Define exactly who is eligible for this promotion using member status and loyalty tiers
              </p>
          </div>
          </div>
        </div>

        {/* Member Status Selection */}
        <div className="space-y-5 w-full">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[--md-sys-color-primary-container] flex items-center justify-center">
              <Shield className="w-4 h-4 text-[--md-sys-color-primary]" />
            </div>
            <h2 className="text-sm font-bold text-[--md-sys-color-on-surface]">Member Status</h2>
          </div>
          <div className="flex flex-wrap gap-4 w-full">
            {memberStatuses.map((status) => (
              <Card
                key={status.id}
                className={`p-3 cursor-pointer transition-colors duration-200 w-[220px] ${
                  selectedMemberStatuses.includes(status.id)
                    ? '!border-1 !border-[--md-sys-color-primary] !bg-[--md-sys-color-surface]'
                    : 'border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary]'
                }`}
                onClick={() => handleMemberStatusToggle(status.id)}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center border border-[$status.color] ${status.color}`}>
                    {status.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-[--md-sys-color-on-surface] truncate">
                      {status.name}
                    </h3>
                    <p className="text-xs text-[--md-sys-color-primary] font-medium">
                      {status.count} members
                    </p>
                  </div>
                  {selectedMemberStatuses.includes(status.id) && (
                    <CheckCircle className="w-5 h-5 text-[--md-sys-color-primary] flex-shrink-0" />
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
        <hr className="w-full border-[--md-sys-color-outline-variant]" />
        {/* Tier Level Selection */}
        <div className="space-y-8 w-full">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[--md-sys-color-primary-container] flex items-center justify-center">
                <Crown className="w-4 h-4 text-[--md-sys-color-primary]" />
              </div>
              <h2 className="text-sm font-bold text-[--md-sys-color-on-surface]">Loyalty Tiers</h2>
            </div>
          </div>
          
          {/* Group A Tiers */}
          <div className="space-y-4 !mt-4">
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-medium text-[--md-sys-color-on-surface]">Traditional Tier Group</h3>
            </div>
            <div className="flex flex-wrap gap-4 w-full">
              {tierLevels.filter(tier => tier.group === 'Group A').map((tier) => (
                <Card
                  key={tier.id}
                  className={`p-3 cursor-pointer transition-colors duration-200 w-[220px] ${
                    selectedTierLevels.includes(tier.id)
                      ? '!border-2 !border-[--md-sys-color-primary] !bg-[--md-sys-color-surface]'
                      : 'border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary]'
                  }`}
                  onClick={() => handleTierLevelToggle(tier.id)}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${tier.color}`}>
                        {tier.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-[--md-sys-color-on-surface] truncate">
                          {tier.name}
                        </h3>
                        <p className="text-xs text-[--md-sys-color-on-surface-variant] truncate">
                          {tier.level}
                        </p>
                      </div>
                      {selectedTierLevels.includes(tier.id) && (
                        <CheckCircle className="w-5 h-5 text-[--md-sys-color-primary] flex-shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-xs text-[--md-sys-color-on-surface-variant]">Points Range</span>
                        <span className="text-xs text-[--md-sys-color-primary] font-medium">
                          {tier.points}
                        </span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-xs text-[--md-sys-color-on-surface-variant]">Members</span>
                        <span className="text-xs text-[--md-sys-color-on-surface-variant] font-medium">
                          {tier.count}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Group B Tiers */}
          <div className="space-y-4 !mb-8">
            <div className="flex items-center gap-3">
              <h3 className="text-sm font-medium text-[--md-sys-color-on-surface]">Modern Tier Group</h3>
            </div>
            <div className="flex flex-wrap gap-4 w-full pb-4">
              {tierLevels.filter(tier => tier.group === 'Group B').map((tier) => (
                <Card
                  key={tier.id}
                  className={`p-3 cursor-pointer transition-colors duration-200 w-[220px] ${
                    selectedTierLevels.includes(tier.id)
                      ? '!border-2 !border-[--md-sys-color-primary] !bg-[--md-sys-color-surface]'
                      : 'border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary]'
                  }`}
                  onClick={() => handleTierLevelToggle(tier.id)}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${tier.color}`}>
                        {tier.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-[--md-sys-color-on-surface] truncate">
                          {tier.name}
                        </h3>
                        <p className="text-xs text-[--md-sys-color-on-surface-variant] truncate">
                          {tier.level}
                        </p>
                      </div>
                      {selectedTierLevels.includes(tier.id) && (
                        <CheckCircle className="w-5 h-5 text-[--md-sys-color-primary] flex-shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                    
                      <span className="text-xs text-[--md-sys-color-on-surface-variant]">Points Range</span>
                      <span className="text-sm text-[--md-sys-color-primary] font-medium">
                        {tier.points}
                      </span>
                      </div>
                      <div className="flex flex-col">
                      <span className="text-xs text-[--md-sys-color-on-surface-variant]">Members</span>
                      <span className="text-sm text-[--md-sys-color-on-surface-variant] font-medium">
                        {tier.count}
                      </span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>



      </div>

      {/* Right Panel - Configuration */}
      <div className="w-96 border-l border-[--md-sys-color-outline-variant] p-6 flex flex-col">
        {!(selectedMemberStatuses.length > 0 || selectedTierLevels.length > 0) ? (
          <div className="flex-1 flex">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-[--md-sys-color-surface-container] rounded-full flex items-center justify-center mx-auto">
                <Users className="w-8 h-8 text-[--md-sys-color-on-surface-variant]" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface] mb-2">
                  Select Audience Criteria
                </h3>
                <p className="text-sm text-[--md-sys-color-on-surface-variant] max-w-xs">
                  Choose member status and tier levels from the left panel to see configuration summary.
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
              {/* Member Status Reset */}
              {selectedMemberStatuses.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                      Member Status Configuration
                    </h3>
                    <button
                      onClick={resetMemberStatuses}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
                      title="Reset member status selections"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset
                    </button>
                  </div>
                  <div className="p-3 bg-[--md-sys-color-surface-container] rounded-lg border-l-4 border-[--md-sys-color-primary]">
                    <div className="flex items-start gap-2">
                      <Shield className="w-4 h-4 text-[--md-sys-color-primary] mt-0.5" />
                      <p className="text-xs text-[--md-sys-color-on-surface-variant]">
                        <strong>Selected:</strong> {selectedMemberStatuses.length} member status(es) selected for this promotion.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Tier Level Reset */}
              {selectedTierLevels.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                      Tier Level Configuration
                    </h3>
                    <button
                      onClick={resetTierLevels}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
                      title="Reset tier level selections"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset
                    </button>
                  </div>
                  <div className="p-3 bg-[--md-sys-color-surface-container] rounded-lg border-l-4 border-[--md-sys-color-primary]">
                    <div className="flex items-start gap-2">
                      <Crown className="w-4 h-4 text-[--md-sys-color-primary] mt-0.5" />
                      <p className="text-xs text-[--md-sys-color-on-surface-variant]">
                        <strong>Selected:</strong> {selectedTierLevels.length} tier level(s) selected for this promotion.
                      </p>
                    </div>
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
              {/* Audience Type */}
              <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                    <Settings className="w-2 h-2 text-white" />
                  </div>
                  <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Audience Type</span>
                </div>
                <span className="text-xs font-semibold text-[--md-sys-color-primary]">
                  {selectedMemberStatuses.length > 0 || selectedTierLevels.length > 0 ? 'Configured' : 'Not Selected'}
                </span>
              </div>

              {/* Member Status */}
              {selectedMemberStatuses.length > 0 && (
                <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                      <Shield className="w-2 h-2 text-white" />
                    </div>
                    <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Member Status</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold text-blue-600">{selectedMemberStatuses.length} selected</span>
                    <CheckCircle className="w-3 h-3 text-green-500" />
                  </div>
                </div>
              )}

              {/* Tier Levels */}
              {selectedTierLevels.length > 0 && (
                <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-purple-500 rounded-full flex items-center justify-center">
                      <Crown className="w-2 h-2 text-white" />
                    </div>
                    <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Tier Levels</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold text-purple-600">{selectedTierLevels.length} selected</span>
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

export default TheAudience;
