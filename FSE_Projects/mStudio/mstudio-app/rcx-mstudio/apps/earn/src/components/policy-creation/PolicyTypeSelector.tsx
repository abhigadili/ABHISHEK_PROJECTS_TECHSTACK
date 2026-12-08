import React from 'react';
import { Card } from '@lm-org/rds';
import {
  Tag,
  Gift,
  Flame,
  Wallet,
  Users,
  Award,
  Settings,
  BarChart2,
  Package2
} from 'lucide-react';

interface PolicyTypeSelectorProps {
  onTypeSelect: (type: string) => void;
  selectedType?: string;
}

const PolicyTypeSelector: React.FC<PolicyTypeSelectorProps> = ({ onTypeSelect, selectedType }) => {
  const policyTypes = [
    {
      id: 'promo',
      name: 'Promotional',
      description: 'Set up promotional promotions and offers',
      icon: Tag,
      disabled: false,
      tags: ['Promotion', 'Offer', 'Discount']
    },
    {
      id: 'reward',
      name: 'Reward',
      description: 'Create promotions for rewarding member actions',
      icon: Gift,
      disabled: false,
      tags: ['Points', 'Reward', 'Action']
    },
    {
      id: 'streak',
      name: 'Streak',
      description: 'Define promotions for consecutive actions',
      icon: Flame,
      disabled: true,
      tags: ['Consecutive', 'Streak']
    },
    {
      id: 'purse',
      name: 'Purse',
      description: 'Manage point accumulation and spending',
      icon: Wallet,
      disabled: true,
      tags: ['Points', 'Spending']
    },
    {
      id: 'tier',
      name: 'Tier',
      description: 'Configure membership tier requirements',
      icon: Users,
      disabled: false,
      tags: ['Membership', 'Tier', 'Level']
    },
    {
      id: 'achievement',
      name: 'Achievement Bonus',
      description: 'Reward members for reaching milestones',
      icon: Award,
      disabled: false,
      tags: ['Milestone', 'Achievement', 'Bonus']
    },
    {
      id: 'adjustment',
      name: 'Adjustment',
      description: 'Configure adjustments from external sources',
      icon: Settings,
      disabled: false,
      tags: ['External', 'Adjustment']
    },
    {
      id: 'partner',
      name: 'Partner',
      description: 'Configure and manage partner integration rules',
      icon: Users,
      disabled: false,
      tags: ['Partner', 'Integration']
    },
    {
      id: 'aggregate',
      name: 'Aggregate',
      description: 'Configure aggregated promotion rules',
      icon: BarChart2,
      disabled: true,
      tags: ['Aggregated', 'Rules']
    }
  ];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-[--md-sys-color-on-surface] mb-4">
          Choose PromotionType
        </h2>
        <p className="text-lg text-[--md-sys-color-on-surface-variant]">
          Select the type of promotion you want to create
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {policyTypes.map((policyType) => {
          const IconComponent = policyType.icon;
          const isSelected = selectedType === policyType.id;
          const isDisabled = policyType.disabled;

          return (
            <Card
              key={policyType.id}
              className={`w-full p-8 rounded-xl min-h-[280px] cursor-pointer transition-all duration-200 ${
                isSelected
                  ? 'bg-[--md-sys-color-primary-container] border-2 border-[--md-sys-color-primary]'
                  : isDisabled
                  ? 'bg-[--md-sys-color-surface-container-low] opacity-50 cursor-not-allowed border border-[--md-sys-color-outline-variant]'
                  : 'bg-white hover:bg-gray-50 border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary]'
              }`}
              onClick={() => !isDisabled && onTypeSelect(policyType.id)}
            >
              <div className="flex flex-col h-full">
                {/* Icon */}
                <div
                  className={`w-14 h-14 rounded-xl mb-4 flex items-center justify-center ${
                    isSelected
                      ? 'bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary]'
                      : 'bg-[--md-sys-color-primary]/5 text-[--md-sys-color-primary]'
                  }`}
                >
                  <IconComponent className="w-7 h-7" />
                </div>

                {/* Title */}
                <h3 className="text-lg font-medium text-[--md-sys-color-on-surface] mb-2">
                  {policyType.name}
                </h3>

                {/* Description */}
                <p className="text-sm text-[--md-sys-color-on-surface-variant] mb-4 flex-1">
                  {policyType.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {policyType.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1.5 text-xs rounded-full bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface-variant]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Usage Count (if available) */}
                {policyType.id === 'promo' && (
                  <div className="text-xs text-[--md-sys-color-on-surface-variant] flex items-center gap-1">
                    <Package2 className="w-3 h-3" />
                    <span>Used 1,234 times</span>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default PolicyTypeSelector;
