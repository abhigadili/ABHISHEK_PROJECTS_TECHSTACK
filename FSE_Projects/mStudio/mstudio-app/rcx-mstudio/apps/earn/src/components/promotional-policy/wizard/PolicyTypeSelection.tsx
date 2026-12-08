import React, { useState } from 'react';
import { Card, Button, Chip } from '@lm-org/rds';
import SearchField from '../shared/SearchField';
import { 
  TrendingUp, 
  ShoppingBag, 
  Clock, 
  Crown,
  DollarSign,
  Package,
  Calendar,
  Star
} from 'lucide-react';
import type { PolicyType, PromotionalPolicy } from '../../../types/promotional-policy';

interface PolicyTypeSelectionProps {
  policy: Partial<PromotionalPolicy>;
  onUpdate: (updates: Partial<PromotionalPolicy>) => void;
  onNext: () => void;
}

const PolicyTypeSelection: React.FC<PolicyTypeSelectionProps> = ({ onUpdate, onNext }) => {
  const [selectedType, setSelectedType] = useState<PolicyType | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const policyTypes: PolicyType[] = [
    {
      id: 'spend-based',
      name: 'Spend-Based Promotions',
      description: 'Reward customers based on their spending amount with tiered rewards',
      icon: DollarSign,
      category: 'spend-based',
      features: ['Minimum spend thresholds', 'Tiered rewards', 'Percentage cashback', 'Fixed amount rewards'],
      tags: ['spend', 'reward', 'tier']
    },
    {
      id: 'quantity-based',
      name: 'Quantity-Based Promotions',
      description: 'Encourage bulk purchases with buy-more-get-more offers',
      icon: Package,
      category: 'quantity-based',
      features: ['BOGO offers', 'Mix & match deals', 'Bundle promotions', 'Volume discounts'],
      tags: ['purchase', 'quantity', 'bundle']
    },
    {
      id: 'time-based',
      name: 'Time-Based Promotions',
      description: 'Create urgency with limited-time offers and flash sales',
      icon: Clock,
      category: 'time-based',
      features: ['Flash sales', 'Happy hour deals', 'Seasonal promotions', 'Weekend specials'],
      tags: ['time', 'urgency', 'limited']
    },
    {
      id: 'member-tier',
      name: 'Member-Tier Promotions',
      description: 'Exclusive rewards for different loyalty tiers and member segments',
      icon: Crown,
      category: 'member-tier',
      features: ['Tier-specific bonuses', 'Upgrade incentives', 'Exclusive access', 'Early bird offers'],
      tags: ['tier', 'exclusive', 'member']
    }
  ];

  const popularTemplates = [
    {
      id: 'spend-more-get-more',
      name: 'Spend More & Get More',
      description: 'Reward customers who spend more with increasing rewards',
      icon: TrendingUp,
      tags: ['spend', 'reward', 'tier'],
      category: 'spend-based'
    },
    {
      id: 'buy-more-save-more',
      name: 'Buy More & Save More',
      description: 'Encourage repeat purchases with increasing rewards',
      icon: ShoppingBag,
      tags: ['purchase', 'reward', 'quantity'],
      category: 'quantity-based'
    },
    {
      id: 'weekend-warrior',
      name: 'Weekend Warrior',
      description: 'Weekend-only promotions for increased foot traffic',
      icon: Calendar,
      tags: ['weekend', 'time', 'special'],
      category: 'time-based'
    },
    {
      id: 'new-member-welcome',
      name: 'New Member Welcome',
      description: 'Welcome new members with a special bonus',
      icon: Star,
      tags: ['enrollment', 'bonus', 'welcome'],
      category: 'member-tier'
    }
  ];

  const filteredTypes = policyTypes.filter(type =>
    type.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    type.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    type.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleTypeSelect = (type: PolicyType) => {
    setSelectedType(type);
    onUpdate({ type });
  };

  const handleTemplateSelect = (template: any) => {
    const type = policyTypes.find(t => t.category === template.category);
    if (type) {
      handleTypeSelect(type);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Search Bar */}
      <div className="mb-6">
        <SearchField
          placeholder="Search policy types..."
          value={searchQuery}
          onChange={setSearchQuery}
          className="w-full"
        />
      </div>

      {/* Popular Templates */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">Popular Templates</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularTemplates.map((template) => (
            <Card
              key={template.id}
              className={`p-4 cursor-pointer transition-all duration-200 hover:shadow-md ${
                selectedType?.category === template.category
                  ? 'ring-2 ring-[--md-sys-color-primary] bg-[--md-sys-color-primary-container]'
                  : 'hover:bg-[--md-sys-color-surface-container-hover]'
              }`}
              onClick={() => handleTemplateSelect(template)}
            >
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[--md-sys-color-primary-container] flex items-center justify-center">
                  <template.icon className="w-6 h-6 text-[--md-sys-color-primary]" />
                </div>
                <div>
                  <h4 className="font-medium text-[--md-sys-color-on-surface]">{template.name}</h4>
                  <p className="text-sm text-[--md-sys-color-on-surface-variant] mt-1">
                    {template.description}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {template.tags.map((tag) => (
                    <Chip key={tag} label={tag} size="small" color="secondary" />
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Policy Types */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">Policy Types</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTypes.map((type) => (
            <Card
              key={type.id}
              className={`p-6 cursor-pointer transition-all duration-200 hover:shadow-md ${
                selectedType?.id === type.id
                  ? 'ring-2 ring-[--md-sys-color-primary] bg-[--md-sys-color-primary-container]'
                  : 'hover:bg-[--md-sys-color-surface-container-hover]'
              }`}
              onClick={() => handleTypeSelect(type)}
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-lg bg-[--md-sys-color-secondary-container] flex items-center justify-center flex-shrink-0">
                  <type.icon className="w-6 h-6 text-[--md-sys-color-secondary]" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-[--md-sys-color-on-surface] mb-2">{type.name}</h4>
                  <p className="text-[--md-sys-color-on-surface-variant] mb-3">{type.description}</p>
                  <div className="space-y-2">
                    <h5 className="text-sm font-medium text-[--md-sys-color-on-surface]">Key Features:</h5>
                    <ul className="text-sm text-[--md-sys-color-on-surface-variant] space-y-1">
                      {type.features.map((feature, index) => (
                        <li key={index} className="flex items-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-[--md-sys-color-primary] mr-2"></span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-3">
                    {type.tags.map((tag) => (
                      <Chip key={tag} label={tag} size="small" color="primary" />
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Selected Type Summary */}
      {selectedType && (
        <Card className="p-6 bg-[--md-sys-color-primary-container] border border-[--md-sys-color-primary]">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <selectedType.icon className="w-6 h-6 text-[--md-sys-color-primary]" />
              <div>
                <h4 className="font-semibold text-[--md-sys-color-primary]">{selectedType.name}</h4>
                <p className="text-sm text-[--md-sys-color-primary]">{selectedType.description}</p>
              </div>
            </div>
            <Button size="medium" onClick={onNext}>
              Configure Promotion
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default PolicyTypeSelection;
