import React from 'react';

/**
 * A simple, clean skeleton loading component for component documentation pages.
 * Provides consistent loading UX across all component pages.
 */
export const ComponentPageSkeleton: React.FC = () => {
  return (
    <div className="p-6 mx-auto max-w-7xl min-h-[700px] animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-lg bg-[--md-sys-color-surface-container-high] animate-pulse" />
        <div>
          <div className="w-32 h-7 bg-[--md-sys-color-surface-container-high] rounded animate-pulse mb-2" />
          <div className="w-64 h-4 bg-[--md-sys-color-surface-container] rounded animate-pulse" />
        </div>
      </div>

      {/* Section Title */}
      <div className="w-24 h-5 bg-[--md-sys-color-surface-container-high] rounded animate-pulse mb-6" />

      {/* Content Lines */}
      <div className="space-y-4 mb-8">
        <div className="w-full h-3 bg-[--md-sys-color-surface-container] rounded animate-pulse" />
        <div className="w-4/5 h-3 bg-[--md-sys-color-surface-container] rounded animate-pulse" />
        <div className="w-3/5 h-3 bg-[--md-sys-color-surface-container] rounded animate-pulse" />
      </div>

      {/* Component Preview Area */}
      <div className="flex gap-3 mb-10">
        <div className="w-20 h-9 bg-[--md-sys-color-surface-container-high] rounded-lg animate-pulse" />
        <div className="w-24 h-9 bg-[--md-sys-color-surface-container-high] rounded-lg animate-pulse" />
        <div className="w-20 h-9 bg-[--md-sys-color-surface-container-high] rounded-lg animate-pulse" />
        <div className="w-16 h-9 bg-[--md-sys-color-surface-container-high] rounded-lg animate-pulse" />
      </div>

      {/* Second Section Title */}
      <div className="w-32 h-5 bg-[--md-sys-color-surface-container-high] rounded animate-pulse mb-6" />

      {/* More Content Lines */}
      <div className="space-y-4 mb-8">
        <div className="w-full h-3 bg-[--md-sys-color-surface-container] rounded animate-pulse" />
        <div className="w-3/4 h-3 bg-[--md-sys-color-surface-container] rounded animate-pulse" />
      </div>

      {/* Second Component Preview */}
      <div className="flex gap-3 mb-10">
        <div className="w-24 h-9 bg-[--md-sys-color-surface-container-high] rounded-lg animate-pulse" />
        <div className="w-20 h-9 bg-[--md-sys-color-surface-container-high] rounded-lg animate-pulse" />
        <div className="w-28 h-9 bg-[--md-sys-color-surface-container-high] rounded-lg animate-pulse" />
      </div>

      {/* Third Section Title */}
      <div className="w-28 h-5 bg-[--md-sys-color-surface-container-high] rounded animate-pulse mb-6" />

      {/* Content Lines */}
      <div className="space-y-4 mb-8">
        <div className="w-2/3 h-3 bg-[--md-sys-color-surface-container] rounded animate-pulse" />
        <div className="w-1/2 h-3 bg-[--md-sys-color-surface-container] rounded animate-pulse" />
        <div className="w-3/4 h-3 bg-[--md-sys-color-surface-container] rounded animate-pulse" />
      </div>

      {/* Third Component Preview */}
      <div className="flex gap-3 mb-10">
        <div className="w-16 h-9 bg-[--md-sys-color-surface-container-high] rounded-lg animate-pulse" />
        <div className="w-20 h-9 bg-[--md-sys-color-surface-container-high] rounded-lg animate-pulse" />
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6 mt-auto border-t border-[--md-sys-color-outline-variant]">
        <div className="w-28 h-10 bg-[--md-sys-color-surface-container] rounded-lg animate-pulse" />
        <div className="w-28 h-10 bg-[--md-sys-color-surface-container] rounded-lg animate-pulse" />
      </div>
    </div>
  );
};

export default ComponentPageSkeleton;
