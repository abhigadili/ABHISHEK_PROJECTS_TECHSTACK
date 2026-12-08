import { Box } from "@mui/material";
import {
    DataGridPro as DataTable,
    GridColDef,
} from "@mui/x-data-grid-pro";
import React from "react";
import { DataGridToolbar } from "./DataGridToolbar";
import { useDataGridPagination } from "./useDataGridPagination";
import {
  baseDataGridStyles,
  cellFocusStyles,
  cellStyles,
  columnHeaderStyles,
  cellPaddingStyles,
  toolbarContainerStyles,
  emptyStateStyles,
} from "./dataGridStyles";

// Re-export types for convenience
export type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid-pro";

// --- Simple Data Grid Component ---
interface SimpleDataGridProps {
  title?: string;
  description?: string;
  rows: any[];
  columns: GridColDef[];
  showFilters?: boolean;
  showColumnFilters?: boolean;
  disableColumnFilters?: boolean;
  disableToolbar?: boolean;
  disableColumnReordering?: boolean;
  disableColumnSorting?: boolean;
  disableColumnResizing?: boolean;
  className?: string;
}

export const SimpleDataGrid: React.FC<SimpleDataGridProps> = ({
  title = "Member Summary",
  description,
  rows,
  columns,
  showFilters = true,
  showColumnFilters = true,
  disableColumnFilters = true,
  disableToolbar = false,
  disableColumnReordering = false,
  disableColumnSorting = false,
  disableColumnResizing = false,
  className = "",
}) => {
  const { paginationModel, setPaginationModel } = useDataGridPagination(10);

  return (
    <div className={className}>
      <Box sx={{ width: "100%" }}>
        <DataTable
          rows={rows}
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
          disableColumnReorder={disableColumnReordering}
          disableColumnSorting={disableColumnSorting}
          disableColumnResize={disableColumnResizing}
          slots={(!disableToolbar && showFilters) ? {
            toolbar: () => <DataGridToolbar title={title} description={description} showColumnFilters={showColumnFilters} />
          } : undefined}
          sx={{
            ...baseDataGridStyles,
            ...cellFocusStyles,
            ...cellStyles,
            "& .MuiDataGrid-row": {},
            ...columnHeaderStyles,
            ...cellPaddingStyles,
            ...toolbarContainerStyles(),
            ...emptyStateStyles(!!rows.length),
          }}
        />
      </Box>
    </div>
  );
};
