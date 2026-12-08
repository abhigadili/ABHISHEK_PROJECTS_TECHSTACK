import { Box } from '@mui/material';
import {
  DataGridPro,
  GridColDef,
} from '@mui/x-data-grid-pro';
import React, { useEffect, useState } from 'react';
import { DataGridToolbar } from "./DataGridToolbar";
import { useDataGridPagination } from "./useDataGridPagination";
import {
  cellFocusStyles,
  cellStyles,
  columnHeaderStyles,
  cellPaddingStyles,
  toolbarContainerStyles,
  emptyStateStyles,
} from "./dataGridStyles";

// Re-export types for convenience
export type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid-pro';

interface AdvancedDataGridProps {
  data: any[];
  columns: GridColDef[];
  onRowSelect?: (row: any) => void;
  showMemberDialog?: boolean;
  setShowMemberDialog?: (show: boolean) => void;
  title?: string;
  description?: string;
  showFilters?: boolean;
  showColumnFilters?: boolean;
  disableColumnFilters?: boolean;
  disableToolbar?: boolean;
  disableColumnReordering?: boolean;
  disableColumnSorting?: boolean;
  disableColumnResizing?: boolean;
  className?: string;
  pinnedColumns?: {
    left?: string[];
    right?: string[];
  };
}

export const AdvancedDataGrid: React.FC<AdvancedDataGridProps> = ({
  data,
  columns,
  title = "Data Table",
  description,
  className = "",
  pinnedColumns,
  showFilters = true,
  showColumnFilters = true,
  disableColumnFilters = true,
  disableToolbar = false,
  disableColumnReordering = false,
  disableColumnSorting = false,
  disableColumnResizing = false
}) => {
  // State management
  const [realTimeEnabled, setRealTimeEnabled] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const { paginationModel, setPaginationModel } = useDataGridPagination(10);
  const [pinnedColumnsState, setPinnedColumnsState] = useState(pinnedColumns || { left: [], right: [] });

  // Update timestamp
  useEffect(() => {
    if (realTimeEnabled) {
      const interval = setInterval(() => {
        setLastUpdated(new Date());
      }, 30000); // Update every 30 seconds
      return () => clearInterval(interval);
    }
  }, [realTimeEnabled]);

  // Update pinned columns when prop changes
  useEffect(() => {
    if (pinnedColumns) {
      setPinnedColumnsState(pinnedColumns);
    }
  }, [pinnedColumns]);

  return (
    <div className={className}>
      <Box sx={{ width: '100%' }}>
        <DataGridPro
          rows={data}
          columns={columns}
          rowHeight={40}
          autoHeight
          density="comfortable"
          disableRowSelectionOnClick
          disableColumnMenu={disableColumnFilters || !showColumnFilters}
          showToolbar={!disableToolbar && showFilters}
          pageSizeOptions={[10, 20, 50]}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          pagination
          pinnedColumns={pinnedColumnsState}
          onPinnedColumnsChange={setPinnedColumnsState}
          filterMode="client"
          getRowId={(row) => row.id}
          disableColumnReorder={disableColumnReordering}
          disableColumnSorting={disableColumnSorting}
          disableColumnResize={disableColumnResizing}
          slots={(!disableToolbar && showFilters) ? {
            toolbar: () => <DataGridToolbar title={title} description={description} showColumnFilters={showColumnFilters} />
          } : undefined}
          sx={{
            borderRadius: 1,
            ...cellFocusStyles,
            '& .MuiDataGrid-cell': {
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              alignItems: 'center',
              display: 'flex',
            },
            '& .MuiDataGrid-row': {},
            ...columnHeaderStyles,
            ...cellPaddingStyles,
            ...emptyStateStyles(!!data.length),

            /* Pinned columns styling */
            '& .MuiDataGrid-pinnedColumns': {
              backgroundColor: 'var(--md-sys-color-surface-container)',
              borderRight: '2px solid var(--md-sys-color-outline-variant)',
              boxShadow: '2px 0 8px var(--md-sys-color-shadow)',
            },
            '& .MuiDataGrid-pinnedColumns:hover': {
              backgroundColor: 'var(--md-sys-color-surface-container)',
            },
            '& .MuiDataGrid-pinnedColumnHeaders': {
              backgroundColor: 'var(--md-sys-color-surface-container)',
              borderRight: '2px solid var(--md-sys-color-outline-variant)',
              boxShadow: '2px 0 8px var(--md-sys-color-shadow)',
            },
            /* Pinned column header border */
            '& .MuiDataGrid-pinnedColumnHeaders .MuiDataGrid-columnHeader:last-of-type': {
              borderRight: '1px solid var(--md-sys-color-outline-variant)',
            },
            '& .MuiDataGrid-row:hover .MuiDataGrid-cell': {
              backgroundColor: 'var(--md-sys-color-surface-container-low) !important',
            },
            /* Scrollable area styling */
            '& .MuiDataGrid-virtualScroller': {
              backgroundColor: 'var(--md-sys-color-surface)',
              '& .MuiDataGrid-row:last-child .MuiDataGrid-cell:last-of-type': {
                paddingRight: 2,
              }
            },
            ...toolbarContainerStyles("transparent"),
          }}
        />
      </Box>
    </div>
  );
};
