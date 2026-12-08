import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface ErrorSidePanelProps {
  drawer?: any;
  errors?: any[];
  onClose?: () => void;
}

const ErrorSidePanel: React.FC<ErrorSidePanelProps> = ({ 
  drawer, 
  errors = [],
  onClose
}) => {
  const [showFiller, setShowFiller] = useState(true);

  const toggleFiller = () => {
    setShowFiller(!showFiller);
  };

  return (
    <div className="h-full overflow-auto mb-0">
      {!showFiller ? (
        <div className="p-10">
          <div className="text-center">
            <div className="text-red-600 font-semibold text-xl bg-red-50 border border-red-600 rounded-md py-2 px-5 mb-2">
              {errors.length}
            </div>
            <div className="text-red-600 font-semibold">Errors</div>
          </div>
        </div>
      ) : (
        <div className="p-10">
          <div className="px-3">
            <div className="flex justify-between items-center mb-2.5">
              <div className="text-xl font-semibold text-gray-900">Errors and Warnings</div>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={onClose || (() => drawer?.toggle?.())}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="h-full overflow-auto pb-14">
              <div className="inline-flex px-2.5 py-1.5 mb-6 text-red-700 border border-red-700 rounded-md">
                <span className="font-semibold mr-0.5">{errors.length}</span> Errors
              </div>
              
              {errors.map((item, index) => (
                <div key={index} className="w-[300px] border-b border-gray-300 mb-6">
                  <div className="text-sm text-gray-600 mb-2">{item}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      <div className={`absolute bottom-0 right-[22px] py-5 flex flex-row-reverse bg-white ${showFiller ? 'w-[391px]' : ''}`}>
        <button 
          onClick={toggleFiller}
          className="focus:outline-none hover:bg-gray-50 p-1 rounded"
        >
          {showFiller ? (
            <ChevronLeft className="h-5 w-5 text-gray-500" />
          ) : (
            <ChevronRight className="h-5 w-5 text-gray-500" />
          )}
        </button>
      </div>
    </div>
  );
};

export default ErrorSidePanel;
