import { Button } from '@lm-org/rds';
import React from 'react';
import { FiClock } from 'react-icons/fi';

interface HeaderDataInterface {
  headerName: string;
  status?: string;
  lastUpdateBy?: string;
  date?: string;
  time?: string;
}

interface FormHeaderProps {
  headerData: HeaderDataInterface;
  properties?: any;
}

const FormHeader: React.FC<FormHeaderProps> = ({ headerData, properties }) => {
  // Helper function to determine status button styling based on status
  const getStatusButtonClasses = (status: string) => {
    switch (status) {
      case 'Revision':
        return 'border border-orange-500 text-orange-900';
      case 'Published':
        return 'border border-green-500 text-green-800';
      default:
        return 'border border-gray-300 text-gray-700';
    }
  };

  return (
    <div className="flex justify-between items-center h-[80px] px-5 py-6 border border-gray-200 border-b-0 rounded-t-lg bg-[--md-sys-color-surface]">
      {/* Left Side - Header Name and Status */}
      <div className="flex items-center">
        <div className="flex items-center gap-4">
          <div className="text-lg font-semibold text-gray-900">
            {headerData.headerName}
          </div>

          {headerData.status && (
            <div>
              <Button
                variant="filled"
                className={`h-[25px] w-[75px] text-xs px-2 py-1 rounded ${getStatusButtonClasses(
                  headerData.status
                )} bg-[--md-sys-color-surface]`}
              >
                {headerData.status}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Right Side - Last Updated Info */}
      {headerData.lastUpdateBy && (
        <div>
          <div className="flex flex-col">
            <div className="flex justify-end">
              <p className="text-base font-medium text-gray-900 mb-0.5">
                Last Updated By
              </p>
            </div>
            <div className="flex items-center gap-1">
              <div>
                <p className="text-xs font-semibold text-gray-600">
                  {headerData.lastUpdateBy}
                </p>
              </div>
              <div className="flex items-center">
                <FiClock className="h-3.5 w-3.5 text-gray-600" />
              </div>
              {headerData.date && (
                <div>
                  <p className="text-xs font-normal text-gray-600">
                    {headerData.date},
                  </p>
                </div>
              )}
              {headerData.time && (
                <div>
                  <p className="text-xs font-normal text-gray-600">
                    {headerData.time}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormHeader;
