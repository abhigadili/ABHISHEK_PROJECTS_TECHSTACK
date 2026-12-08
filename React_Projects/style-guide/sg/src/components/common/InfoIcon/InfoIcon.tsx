import React from 'react';

import { Tooltip } from '../Tooltip/Tooltip';

interface InfoIconProps {
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  variant?: 'light' | 'dark' | 'outline';
}

export const InfoIcon: React.FC<InfoIconProps> = ({ 
  content, 
  position = 'top',
  variant = 'outline'
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'light':
        return 'bg-[--md-sys-color-on-primary] text-[--md-sys-color-primary]';
      case 'dark':
        return 'bg-[--md-sys-color-on-inverse-surface] text-[--md-sys-color-inverse-surface]';
      case 'outline':
      default:
        return 'bg-[--md-sys-color-outline] text-[--md-sys-color-surface] hover:bg-[--md-sys-color-on-surface-variant]';
    }
  };

  return (
    <Tooltip title={content} placement={position}>
      <span className={`inline-flex items-center justify-center w-4 h-4 text-xs rounded-full cursor-help transition-colors ${getVariantClasses()}`}>
        i
      </span>
    </Tooltip>
  );
}; 