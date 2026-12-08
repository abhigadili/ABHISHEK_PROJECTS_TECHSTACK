import React from 'react';
import type { PolicyType } from '../types/types';
import { PolicyTypeCard } from './policy/PolicyTypeCard';

interface PolicyTypeSelectorProps {
  policyTypes: Array<{
    id: PolicyType;
    title: string;
    description: string;
    icon: React.ElementType;
    disabled: boolean;
  }>;
  selectedPolicyType: PolicyType | null;
  onPolicySelect: (policy: PolicyType) => void;
}

export function PolicyTypeSelector({ 
  policyTypes, 
  selectedPolicyType, 
  onPolicySelect 
}: PolicyTypeSelectorProps) {
  return (
    <div className="flex flex-wrap gap-6">
      {policyTypes.map((policy) => (
        <PolicyTypeCard
          key={policy.id}
          policy={policy}
          isSelected={selectedPolicyType === policy.id}
          onSelect={onPolicySelect}
        />
      ))}
    </div>
  );
}