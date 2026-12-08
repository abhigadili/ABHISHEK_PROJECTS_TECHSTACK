import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, X } from 'lucide-react';
import { Button } from '@lm-org/rds';

interface ErrorSidePanelProps {
  drawer?: any;
  errors?: any[];
  onClose?: () => void;
  onPanelStateChange?: (isExpanded: boolean) => void;
}

const ErrorSidePanel: React.FC<ErrorSidePanelProps> = ({
  drawer,
  errors = [],
  onClose,
  onPanelStateChange,
}) => {
  const [showFiller, setShowFiller] = useState(true);

  const toggleFiller = () => {
    setShowFiller(!showFiller);
  };

  useEffect(() => {
    if (onPanelStateChange) {
      onPanelStateChange(showFiller);
    }
  }, [showFiller, onPanelStateChange]);

  return (
    <div className="min-h-full w-full flex flex-col bg-[--md-sys-color-surface-container-lowest]">
      {!showFiller ? (
        // Collapsed state
        <div className="flex-1 flex flex-col max-h-[85%]">
          <div className="flex-1 flex items-start justify-start p-2">
            <div className="text-center">
              <div className="text-red-600 font-semibold text-xl bg-red-50 border border-red-600 rounded-md py-2 px-5 mb-2 min-w-[60px]">
                {errors.length}
              </div>
              <div className="text-red-600 font-semibold text-sm">Errors</div>
            </div>
          </div>

          {/* Toggle button for collapsed state - ALWAYS visible */}
          <div className="h-16 flex items-center justify-end px-3 bg-[--md-sys-color-surface-container-lowest] border-t border-gray-200">
            <Button
              size="icon"
              onClick={toggleFiller}
              className="hover:bg-gray-100 w-18 h-18"
            >
              <ChevronsLeft className="h-6 w-6" />
            </Button>
          </div>
        </div>
      ) : (
        // Expanded state
        <div className="flex-1 flex flex-col">
          {/* Header - Fixed height */}
          <div className="h-auto flex-shrink-0 p-5 border-gray-200 bg-[--md-sys-color-surface-container-lowest]">
            <div className="flex justify-between items-center mb-4">
              <div className="text-xl font-semibold text-gray-900">
                Errors and Warnings
              </div>
              <Button
                size="icon"
                onClick={onClose || (() => drawer?.toggle?.())}
                className="hover:bg-gray-100"
              >
                <X className="h-6 w-6" />
              </Button>
            </div>

            {/* Error count badge */}
            <div className="inline-flex px-3 py-1.5 text-red-700 bg-red-50 border border-red-300 rounded-md text-sm">
              <span className="font-semibold mr-1">{errors.length}</span>
              {errors.length === 1 ? 'Error' : 'Errors'}
            </div>
          </div>

          {/* Scrollable content area - calculated height */}
          <div
            className="flex-1 overflow-y-auto overflow-x-hidden px-5 max-h-[55%]"
            // Total height - header height - footer height
          >
            <div className="py-3">
              {errors.map((item, index) => (
                <div
                  key={index}
                  className={`'mb-4 pb-4 border-b border-gray-200  last:mb-0' ${errors.length >= 1 ? 'last:border-b-0' : ''}`}
                >
                  <div className="text-sm text-gray-700 leading-relaxed break-words mt-4">
                    {item}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Toggle button for expanded state - Fixed height, ALWAYS visible */}
          <div className="h-16 flex items-center justify-end px-3 bg-white border-gray-200 flex-shrink-0">
            <Button
              size="icon"
              onClick={toggleFiller}
              className="hover:bg-gray-100 w-18 h-18"
            >
              <ChevronRight className="h-6 w-6" />
              <ChevronRight className="h-6 w-6 ml-[-16px]" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ErrorSidePanel;
