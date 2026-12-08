import React, { useState, useEffect } from 'react';
import { usePolicies } from '../../hooks/usePolicies';

const defaultTierColors = {
  Diamond: {
    bg: 'bg-gradient-to-r from-[#242924] to-[#2c332c]',
    text: 'text-white',
    border: 'border-[#242924]',
    shadow: 'shadow-[#242924]/20',
  },
  Platinum: {
    bg: 'bg-gradient-to-r from-[#d9d8d5] to-[#e5e4e1]',
    text: 'text-gray-900',
    border: 'border-[#d9d8d5]',
    shadow: 'shadow-[#d9d8d5]/20',
  },
  Gold: {
    bg: 'bg-gradient-to-r from-[#dfad60] to-[#e5b97a]',
    text: 'text-gray-900',
    border: 'border-[#dfad60]',
    shadow: 'shadow-[#dfad60]/20',
  },
  Silver: {
    bg: 'bg-gradient-to-r from-[#96978e] to-[#a2a39a]',
    text: 'text-white',
    border: 'border-[#96978e]',
    shadow: 'shadow-[#96978e]/20',
  },
  Base: {
    bg: 'bg-gradient-to-r from-gray-100 to-gray-200',
    text: 'text-gray-700',
    border: 'border-gray-200',
    shadow: 'shadow-gray-200/20',
  },
};

export function TierBadge({ tier, size = 'md', className = '' }) {
  const [tierColors, setTierColors] = useState(defaultTierColors);
  const { tierPolicies, isLoading } = usePolicies();

  useEffect(() => {
    if (!isLoading && tierPolicies.length > 0) {
      const colors = tierPolicies.reduce((acc, policy) => {
        policy.levels.forEach(level => {
          if (level.ext?.color) {
            acc[level.name] = {
              bg: `bg-gradient-to-r from-[${level.ext.color}] to-[${level.ext.color}]/80`,
              text: level.ext.textColor === 'dark' ? 'text-gray-900' : 'text-white',
              border: `border-[${level.ext.color}]`,
              shadow: `shadow-[${level.ext.color}]/20`,
            };
          }
        });
        return acc;
      }, { ...defaultTierColors });

      setTierColors(colors);
    }
  }, [tierPolicies, isLoading, tier]);

  const tierConfig = tierColors[tier] || tierColors.Base;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <div
      className={`
        inline-flex items-center justify-between
        ${sizeClasses[size]}
        ${tierConfig.bg}
        ${tierConfig.text}
        border ${tierConfig.border}
        font-semibold rounded-md
        shadow-lg ${tierConfig.shadow}
        transition-all duration-200 ease-in-out
        backdrop-blur-sm
        ${className}
      `}
    >
      <span>{tier.name}</span>
      <span>{tier.status}</span>
    </div>
  );
}