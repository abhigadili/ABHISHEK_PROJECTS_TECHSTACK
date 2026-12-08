import React from "react";

interface SectionHeaderProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  description,
  icon,
}) => {
  return (
    <div className="flex items-center gap-3 mb-6">
      {icon && (
        <div className="w-12 h-12 rounded-[4px] bg-[--md-sys-color-primary-container] flex items-center justify-center">
          {icon}
        </div>
      )}
      <div>
        <h2 className="text-2xl font-semibold text-[--md-sys-color-on-surface]">
          {title}
        </h2>
        {description && (
          <p className="text-[--md-sys-color-on-surface-variant]">
            {description}
          </p>
        )}
      </div>
    </div>
  );
};
