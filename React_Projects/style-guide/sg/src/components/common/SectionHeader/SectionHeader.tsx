import { Info } from 'lucide-react';
import React from 'react';

import { Tooltip } from '../../../index';

interface SectionHeaderProps {
  title: string;
  description?: string;
  className?: string;
  variant?: 'h3' | 'h2';
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  description,
  className = '',
  variant = 'h3'
}) => {
  const baseClasses = "font-medium text-[--md-sys-color-on-surface] mb-4 flex items-center gap-2";
  const variantClasses = variant === 'h2'
    ? "text-2xl"
    : "text-xl";

  const Tag = variant as keyof JSX.IntrinsicElements;

  return (
    <Tag className={`${variantClasses} ${baseClasses} ${className}`}>
      {title}
      {description && (
        <Tooltip title={description}>
          <Info className="w-4 h-4 text-[--md-sys-color-on-surface-variant] cursor-help" />
        </Tooltip>
      )}
    </Tag>
  );
}; 