import React from 'react';

import { cn } from '../utils/cn';

interface ExampleCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export const ExampleCard: React.FC<ExampleCardProps> = ({
  title,
  description,
  children,
  className
}) => {
  return (
    <div className={cn(
      "bg-[--md-sys-color-surface] p-6 rounded-xl border border-[--md-sys-color-outline-variant]",
      className
    )}>
      <h3 className="text-xl font-medium text-[--md-sys-color-on-surface] mb-4">{title}</h3>
      {description && (
        <p className="text-[--md-sys-color-on-surface-variant] mb-4">{description}</p>
      )}
      <div className="mt-4">
        {children}
      </div>
    </div>
  );
};