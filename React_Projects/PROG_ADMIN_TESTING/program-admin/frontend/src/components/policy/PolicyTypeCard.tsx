import React from 'react';
import { AlertCircle } from 'lucide-react';
import type { PolicyType } from '../../types/types';

interface PolicyTypeCardProps {
  policy: {
    id: PolicyType;
    title: string;
    description: string;
    icon: React.ElementType;
    disabled: boolean;
  };
  isSelected: boolean;
  onSelect: (policyId: PolicyType) => void;
}

export function PolicyTypeCard({ policy, isSelected, onSelect }: PolicyTypeCardProps) {
  return (
    <button
      onClick={() => onSelect(policy.id)}
      className={`w-[250px] p-6 rounded-xl text-left transition-all ${
        isSelected
          ? 'bg-primary-container border-2 border-primary'
          : policy.disabled
          ? 'bg-surface-container-low cursor-not-allowed opacity-50'
          : 'bg-white hover:bg-gray-50 border border-outline-variant'
      } shadow-elevation-1 hover:shadow-elevation-2`}
      disabled={policy.disabled}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
        isSelected
          ? 'bg-primary text-on-primary'
          : 'bg-primary/5 text-primary'
      }`}>
        <policy.icon className="w-6 h-6" />
      </div>
      <h3 className={`text-lg font-medium mb-2 ${
        isSelected
          ? 'text-on-primary-container'
          : 'text-on-surface'
      }`}>
        {policy.title}
      </h3>
      <p className={`text-sm ${
        isSelected
          ? 'text-on-primary-container/90'
          : 'text-on-surface-variant'
      }`}>
        {policy.description}
      </p>
      {policy.disabled && (
        <div className="flex items-center gap-2 mt-4 text-sm text-on-surface-variant">
          <AlertCircle className="w-4 h-4" />
          <span>Coming soon</span>
        </div>
      )}
    </button>
  );
}