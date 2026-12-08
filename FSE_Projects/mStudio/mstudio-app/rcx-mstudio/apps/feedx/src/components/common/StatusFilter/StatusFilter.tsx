import { ButtonGroup } from '@lm-org/rds';
import React, { useState, useEffect } from 'react';

interface StatusFilterProps {
  statusFilter?: string;
  onFilterChange?: (status: string) => void;
}

const StatusFilter: React.FC<StatusFilterProps> = ({
  statusFilter = 'all',
  onFilterChange,
}) => {
  const [selectedStatus, setSelectedStatus] = useState(statusFilter || 'all');

  useEffect(() => {
    setSelectedStatus(statusFilter || 'all');
  }, [statusFilter]);

  const handleStatusChange = (status: any) => {
    setSelectedStatus(status);
    if (onFilterChange) {
      onFilterChange(status);
    }
  };

  return (
    <div className="inline-flex rounded-md shadow-sm">
      <ButtonGroup
        className="btn-group"
        value={selectedStatus}
        onChange={handleStatusChange}
        variant="outlined"
        options={[
          { value: 'all', label: 'All' },
          { value: 'Failed', label: 'Failed' },
          { value: 'Succeeded', label: 'Succeeded' },
        ]}
      />
    </div>
  );
};

export default StatusFilter;
