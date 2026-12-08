import { ChevronLeft, ChevronRight } from 'lucide-react';
import React from 'react';

interface PageNavigationProps {
  previousPage?: {
    title: string;
    path: string;
  };
  nextPage?: {
    title: string;
    path: string;
  };
  'data-testid'?: string;
}

export const PageNavigation: React.FC<PageNavigationProps> = ({ previousPage, nextPage, 'data-testid': dataTestId }) => {
  return (
    <div 
      data-testid={dataTestId}
      className="flex items-center justify-between mt-12 pt-6 border-t border-[--md-sys-color-outline-variant]"
    >
      {previousPage ? (
        <a
          href={previousPage.path}
          className="flex items-center gap-2 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary]"
        >
          <ChevronLeft className="w-4 h-4" />
          <div className="flex flex-col">
            <span className="text-xs text-[--md-sys-color-on-surface-variant]">Previous</span>
            <span>{previousPage.title}</span>
          </div>
        </a>
      ) : (
        <div />
      )}

      {nextPage ? (
        <a
          href={nextPage.path}
          className="flex items-center gap-2 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] text-right"
        >
          <div className="flex flex-col">
            <span className="text-xs text-[--md-sys-color-on-surface-variant]">Next</span>
            <span>{nextPage.title}</span>
          </div>
          <ChevronRight className="w-4 h-4" />
        </a>
      ) : (
        <div />
      )}
    </div>
  );
}; 