import React, { useState } from 'react';
import { Trophy, AlertCircle } from 'lucide-react';
// import type { TierGroup } from '../../types/types';

interface SelectTierContentProps {
  onSelect: (tierId: string) => void;
}

interface TierGroup {
  id: string;
  name: string;
  description: string;
  isPrimary: boolean;
  tiers: TierPolicies[];
}

interface TierPolicies{
  id: string;
  name: string;
  level: number;
  threshold: number;
  benefits: string[];
  color: string;
}

// Mock data for tier groups
const mockTierGroups: TierGroup[] = [
  {
    id: 'group1',
    name: 'Standard Loyalty Program',
    description: 'Default tier progression for regular members',
    isPrimary: true,
    tiers: [
      {
        id: 'bronze',
        name: 'Bronze',
        level: 1,
        threshold: 0,
        benefits: ['Basic rewards', '1x points multiplier'],
        color: '#CD7F32'
      },
      {
        id: 'silver',
        name: 'Silver',
        level: 2,
        threshold: 1000,
        benefits: ['Premium rewards', '2x points multiplier', 'Priority support'],
        color: '#C0C0C0'
      },
      {
        id: 'gold',
        name: 'Gold',
        level: 3,
        threshold: 5000,
        benefits: ['VIP rewards', '3x points multiplier', '24/7 support', 'Exclusive events'],
        color: '#FFD700'
      }
    ]
  },
  {
    id: 'group2',
    name: 'Premium Membership',
    description: 'Exclusive tiers for premium customers',
    isPrimary: false,
    tiers: [
      {
        id: 'platinum',
        name: 'Platinum',
        level: 1,
        threshold: 10000,
        benefits: ['Platinum rewards', '4x points multiplier', 'Concierge service'],
        color: '#E5E4E2'
      },
      {
        id: 'diamond',
        name: 'Diamond',
        level: 2,
        threshold: 25000,
        benefits: ['Diamond rewards', '5x points multiplier', 'Personal assistant'],
        color: '#B9F2FF'
      }
    ]
  }
];

export function SelectTierContent({ onSelect }: SelectTierContentProps) {
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  const handleTierSelect = (groupId: string, tierId: string) => {
    setSelectedGroup(groupId);
    setSelectedTier(tierId);
  };

  const handleContinue = () => {
    if (selectedTier) {
      onSelect(selectedTier);
    }
  };

  return (
    <div className="bg-white rounded-xl p-8 shadow-elevation-1">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Trophy className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-on-surface">Select Achievement Tier</h2>
          <p className="text-on-surface-variant">Choose a tier to configure achievement bonus</p>
        </div>
      </div>

      <div className="mb-6 flex items-center gap-3 p-4 bg-blue-100 text-blue-800 rounded-lg">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <p>Select a tier level to configure the achievement bonus. Members will receive the bonus when they reach this tier.</p>
      </div>

      <div className="space-y-8">
        {mockTierGroups.map((group) => (
          <div key={group.id} className="border border-outline-variant rounded-xl overflow-hidden">
            <div className="bg-surface-container-low p-4 border-b border-outline-variant">
              <h3 className="font-medium text-on-surface">{group.name}</h3>
              <p className="text-sm text-on-surface-variant mt-1">{group.description}</p>
              {group.isPrimary && (
                <span className="inline-flex items-center px-2 py-1 mt-2 bg-primary/10 text-primary rounded-full text-xs">
                  Primary Group
                </span>
              )}
            </div>
            
            <div className="p-4 grid grid-cols-3 gap-4">
              {group.tiers.map((tier) => (
                <button
                  key={tier.id}
                  onClick={() => handleTierSelect(group.id, tier.id)}
                  className={`p-4 rounded-lg border text-left transition-all ${
                    selectedTier === tier.id
                      ? 'border-primary bg-primary/5'
                      : 'border-outline-variant hover:bg-surface-container-highest'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: tier.color + '20', color: tier.color }}
                    >
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-medium text-on-surface">{tier.name}</h4>
                      <p className="text-sm text-on-surface-variant">Level {tier.level}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div>
                      <label className="text-xs text-on-surface-variant">Threshold</label>
                      <p className="text-sm text-on-surface">{tier.threshold.toLocaleString()} points</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={handleContinue}
          disabled={!selectedTier}
          className={`px-6 py-3 rounded-lg transition-colors flex items-center gap-2 ${
            selectedTier
              ? 'bg-primary text-on-primary hover:bg-primary/90'
              : 'bg-surface-container-highest text-on-surface-variant cursor-not-allowed'
          }`}
        >
          Continue
        </button>
      </div>
    </div>
  );
}