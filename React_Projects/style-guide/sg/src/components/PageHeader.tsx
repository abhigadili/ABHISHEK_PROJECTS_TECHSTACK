import React from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  icon
}) => {
  return (
    <div className="flex items-start gap-4">
      <div className="p-2 rounded-[4px] bg-[--md-sys-color-primary-container] mt-1">
        <span className="text-[--md-sys-color-primary]">
            {icon}
        </span>
      </div>
      <div className="flex-1 space-y-2">
        <div className="flex gap-3 flex-col">
          <h1 className="text-3xl lg:text-4xl font-bold text-[--md-sys-color-on-surface]">
          {title}
          </h1>
          {description && (
        <p className="text-lg text-[--md-sys-color-on-surface-variant] max-w-4xl">
            {description}
          </p>
        )}
        </div>
      </div>
    </div>
  );
};