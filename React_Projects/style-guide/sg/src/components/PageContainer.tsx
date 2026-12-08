import React from "react";

interface PageContainerProps {
  children: React.ReactNode;
  title: string;
  description?: string;
  icon?: React.ReactNode;
}

const PageContainer: React.FC<PageContainerProps> = ({
  children,
  title,
  description,
  icon,
}) => {
  return (
    <div className="w-full max-w-screen-lg mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-4 bg-[--md-sys-color-background] text-[--md-sys-color-on-background]">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-4">
          {icon && (
            <span className="text-[--md-sys-color-primary] text-3xl sm:text-4xl">{icon}</span>
          )}
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[--md-sys-color-on-background]">
            {title}
          </h1>
        </div>
        {description && (
          <p className="text-base sm:text-lg md:text-xl text-[--md-sys-color-on-background-variant] max-w-3xl">
            {description}
          </p>
        )}
      </div>

      {/* Main Content */}
      <div className="space-y-8">{children}</div>
    </div>
  );
};

export default PageContainer;
