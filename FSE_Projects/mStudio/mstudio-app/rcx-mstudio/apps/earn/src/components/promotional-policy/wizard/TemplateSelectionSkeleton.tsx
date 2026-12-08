import React from 'react';

const TemplateSelectionSkeleton: React.FC = () => {
  return (
    <div className="flex h-full">
      {/* Left Panel - Template Selection Skeleton */}
      <div className="p-6 overflow-y-auto border-r border-[--md-sys-color-outline-variant] w-4/6">
        <div className="max-w-[650px]">
          {/* Header Skeleton */}
          <div className="flex items-start gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-gray-200 animate-pulse"></div>
            <div className="flex-1">
              <div className="h-6 w-48 bg-gray-200 rounded animate-pulse mb-2"></div>
              <div className="h-4 w-96 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>

          {/* Template Cards Skeleton */}
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                  <div className="flex-1 space-y-3">
                    <div className="h-5 w-32 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-4 w-full bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse"></div>
                    <div className="flex gap-2">
                      <div className="h-6 w-16 bg-gray-200 rounded-full animate-pulse"></div>
                      <div className="h-6 w-20 bg-gray-200 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Preview Skeleton */}
      <div className="p-6 overflow-y-auto w-2/6">
        <div className="mb-6">
          <div className="h-6 w-32 bg-gray-200 rounded animate-pulse mb-3"></div>
          <div className="p-6 bg-gray-200 rounded-xl animate-pulse">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gray-300 rounded-lg animate-pulse"></div>
              <div className="flex-1">
                <div className="h-5 w-40 bg-gray-300 rounded animate-pulse mb-2"></div>
                <div className="h-4 w-48 bg-gray-300 rounded animate-pulse"></div>
              </div>
            </div>
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="h-4 w-24 bg-gray-300 rounded animate-pulse"></div>
                  <div className="ml-8 space-y-2">
                    <div className="h-3 w-32 bg-gray-300 rounded animate-pulse"></div>
                    <div className="h-3 w-28 bg-gray-300 rounded animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateSelectionSkeleton;
