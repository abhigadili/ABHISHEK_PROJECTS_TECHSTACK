import React, { useState, useEffect } from 'react';

interface StatusFilterProps {
  statusFilter?: string;
  onFilterChange?: (status: string) => void;
}

const StatusFilter: React.FC<StatusFilterProps> = ({
  statusFilter = 'all',
  onFilterChange
}) => {
  const [selectedStatus, setSelectedStatus] = useState(statusFilter || 'all');

  useEffect(() => {
    setSelectedStatus(statusFilter || 'all');
  }, [statusFilter]);

  const handleStatusChange = (status: string) => {
    setSelectedStatus(status);
    if (onFilterChange) {
      onFilterChange(status);
    }
  };

  return (
    <div className="inline-flex rounded-md shadow-sm">
      <button
        type="button"
        className={`relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-l-md border ${
          selectedStatus === 'all'
            ? 'bg-blue-50 border-blue-400 text-blue-700'
            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
        }`}
        onClick={() => handleStatusChange('all')}
      >
        All
      </button>
      <button
        type="button"
        className={`relative inline-flex items-center px-4 py-2 text-sm font-medium border-t border-b ${
          selectedStatus === 'Failed'
            ? 'bg-blue-50 border-blue-400 text-blue-700'
            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
        }`}
        onClick={() => handleStatusChange('Failed')}
      >
        Failed
      </button>
      <button
        type="button"
        className={`relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-r-md border ${
          selectedStatus === 'Succeeded'
            ? 'bg-blue-50 border-blue-400 text-blue-700'
            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
        }`}
        onClick={() => handleStatusChange('Succeeded')}
      >
        Succeeded
      </button>
    </div>
  );
};

export default StatusFilter;
