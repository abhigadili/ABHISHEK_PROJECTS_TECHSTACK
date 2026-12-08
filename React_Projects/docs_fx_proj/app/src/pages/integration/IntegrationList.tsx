import React, { useEffect, useRef } from 'react';
import { announce } from '@react-aria/live-announcer';
import Dialog from '@mui/material/Dialog';
import DynamicTable from '@/components/common/DynamicTable/DynamicTable';

interface IntegrationListProps {
  config: any;
  data: any[];
  handler: any;
  isView?: boolean;
}

const IntegrationList: React.FC<IntegrationListProps> = ({
  config,
  data,
  handler,
  isView = false
}) => {
  // For assistive technology announcements
  const announceSort = (sortDirection: string | undefined) => {
    if (sortDirection) {
      announce(`Sorted ${sortDirection}ending`);
    } else {
      announce('Sorting cleared');
    }
  };

  const getClassName = (statusParam: string) => {
    return `status-${statusParam.toLowerCase()}`;
  };

  return (
    <div className="responsive-table">
      {config && (
        <DynamicTable
          key={`dynamic-table-${data.length}`}
          config={config}
          data={data}
          handlers={handler}
          isView={isView}
          // onSortChange={(sortState) => 
          //   announceSort(sortState.direction)
          // }
        />
      )}
    </div>
  );
};

export default IntegrationList;