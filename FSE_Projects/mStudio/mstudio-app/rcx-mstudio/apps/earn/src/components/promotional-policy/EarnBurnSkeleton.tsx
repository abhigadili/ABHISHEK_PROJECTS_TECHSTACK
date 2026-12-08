import React from 'react';

const EarnBurnSkeleton: React.FC = () => {
  return (
    <div className="p-6 space-y-6 relative !bg-white">
      {/* Header Section Skeleton */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-80 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-4 w-96 bg-gray-200 rounded animate-pulse"></div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-10 w-48 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-10 w-56 bg-gray-200 rounded animate-pulse"></div>
        </div>
      </div>



      {/* AdvancedDataTable Skeleton - Simplified to match RDS component */}
      <div className="w-full bg-white border border-gray-200 rounded-lg overflow-hidden">
        {/* Table Header with Search and Filters */}
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-6 w-32 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-8 w-48 bg-gray-300 rounded animate-pulse"></div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-8 w-20 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-8 w-8 bg-gray-300 rounded animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Column Headers */}
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-4">
            <div className="w-4 h-4 bg-gray-300 rounded animate-pulse"></div>
            <div className="h-4 w-32 bg-gray-300 rounded animate-pulse"></div>
            <div className="h-4 w-16 bg-gray-300 rounded animate-pulse"></div>
            <div className="h-4 w-20 bg-gray-300 rounded animate-pulse"></div>
            <div className="h-4 w-20 bg-gray-300 rounded animate-pulse"></div>
            <div className="h-4 w-16 bg-gray-300 rounded animate-pulse"></div>
            <div className="h-4 w-20 bg-gray-300 rounded animate-pulse"></div>
            <div className="h-4 w-16 bg-gray-300 rounded animate-pulse"></div>
            <div className="h-4 w-20 bg-gray-300 rounded animate-pulse"></div>
          </div>
        </div>

        {/* Table Rows Skeleton */}
        <div className="divide-y divide-gray-200">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="px-4 py-4 hover:bg-gray-50">
              <div className="flex items-center gap-4">
                {/* Checkbox */}
                <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
                
                {/* Promotion Name */}
                <div className="flex-1 space-y-1">
                  <div className="h-4 w-48 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-3 w-64 bg-gray-200 rounded animate-pulse"></div>
                </div>
                
                {/* Type */}
                <div className="h-6 w-16 bg-gray-200 rounded-full animate-pulse"></div>
                
                {/* Threshold */}
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                
                {/* Priority */}
                <div className="h-6 w-16 bg-gray-200 rounded-full animate-pulse"></div>
                
                {/* Usage */}
                <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                
                {/* Total Value */}
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                
                {/* Start Date */}
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                
                {/* End Date */}
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                
                {/* Status */}
                <div className="h-6 w-20 bg-gray-200 rounded-full animate-pulse"></div>
                
                {/* Actions */}
                <div className="flex items-center gap-1">
                  <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Table Footer with Pagination */}
        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-4 w-32 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-8 w-16 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-4 w-20 bg-gray-300 rounded animate-pulse"></div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-8 w-8 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-8 w-8 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-8 w-8 bg-gray-300 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EarnBurnSkeleton;
