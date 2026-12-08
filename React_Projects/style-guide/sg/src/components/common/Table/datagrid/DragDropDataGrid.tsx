import { Box, Typography } from "@mui/material";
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
  emptyStateStyles,
  toolbarContainerStyles,
} from "./dataGridStyles";

// Re-export types for convenience
export type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid-pro";

// --- Drag Drop Sorting Data Table Component ---
interface DragDropDataGridProps {
  title?: string;
  description?: string;
  rows: any[];
  columns: GridColDef[];
  onRowOrderChange?: (params: any) => void;
  onColumnOrderChange?: (params: any) => void;
  showFilters?: boolean;
  showColumnFilters?: boolean;
  disableColumnFilters?: boolean;
  disableToolbar?: boolean;
  disableColumnReordering?: boolean;
  disableColumnSorting?: boolean;
  disableColumnResizing?: boolean;
  className?: string;
}

export const DragDropDataGrid: React.FC<DragDropDataGridProps> = ({
  title = "Adjust Row Order",
  description,
  rows,
  columns,
  onRowOrderChange,
  onColumnOrderChange,
  showFilters = true,
  showColumnFilters = true,
  disableColumnFilters = true,
  disableToolbar = false,
  disableColumnReordering = false,
  disableColumnSorting = false,
  disableColumnResizing = false,
  className = "",
}) => {
  const reorderSearch = "";
  const { paginationModel, setPaginationModel } = useDataGridPagination(10);

  // Ensure rows and columns are always arrays to prevent crashes
  const safeRows = Array.isArray(rows) ? rows : [];
  const safeColumns = Array.isArray(columns) ? columns : [];

  // Enhance rows with __reorder__ field for custom drag preview
  const enhancedRows = safeRows.map((row) => {
    // Create a comprehensive preview string with column names and values
    const previewFields = safeColumns.map((column) => {
      const value = row[column.field];
      const displayValue = value || '-';
      const columnName = column.headerName || column.field;
      // Format as "Column: Value" with padding for alignment
      return `${columnName}: ${displayValue}`.padEnd(25, ' ');
    }).join('  |  ');

    return {
      ...row,
      __reorder__: `Row #${row.id}  |  ${previewFields}`
    };
  });

  const handleRowOrderChange = (params: any) => {
    if (onRowOrderChange) {
      onRowOrderChange(params);
    }
  };

  // Enhanced error handling for column reordering to prevent crashes
  const handleColumnOrderChange = (params: any) => {
    if (onColumnOrderChange && params && params.columnFields && Array.isArray(params.columnFields)) {
      try {
        onColumnOrderChange(params);
      } catch (error) {
        console.error("Error handling column order change:", error);
      }
    }
  };

  // Don't render if there are no valid columns
  if (safeColumns.length === 0) {
    console.warn("DragDropDataGrid: No valid columns provided, rendering fallback");
    return (
      <div className={className}>
        <Box sx={{ width: "100%", p: 2, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            No columns available to display
          </Typography>
        </Box>
      </div>
    );
  }

  return (
    <div className={className}>
      <Box sx={{ width: "100%", position: "relative" }}>
        <DataTable
          rows={enhancedRows}
          columns={safeColumns}
          rowHeight={40}
          autoHeight
          density="comfortable"
          disableRowSelectionOnClick
          disableColumnMenu={disableColumnFilters || !showColumnFilters}
          rowReordering
          onRowOrderChange={handleRowOrderChange}
          onColumnOrderChange={handleColumnOrderChange}
          showToolbar={!disableToolbar && showFilters}
          pageSizeOptions={[10, 20, 50]}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          pagination
          disableColumnSorting={disableColumnSorting}
          disableColumnResize={disableColumnResizing}
          disableColumnReorder={disableColumnReordering}
          slots={(!disableToolbar && showFilters) ? {
            toolbar: () => <DataGridToolbar title={title} description={description} showColumnFilters={showColumnFilters} />
          } : undefined}
          sx={{
            ...baseDataGridStyles,
            ...cellFocusStyles,
            ...cellStyles,
            "& .MuiDataGrid-row": {
              backgroundColor: "var(--md-sys-color-surface-container-lowest)",
              transition: "box-shadow 0.2s, background 0.2s",
              "&:hover": {
                backgroundColor: "var(--md-sys-color-surface-variant)",
                boxShadow: "0 2px 8px var(--md-sys-color-shadow)",
              },
            },
            "& .MuiDataGrid-row.MuiDataGrid-row--dragging": {
              background: "var(--md-sys-color-primary-container)",
              boxShadow: "0 8px 32px var(--md-sys-color-shadow)",
              opacity: 0.9,
              border: "2px solid var(--md-sys-color-primary)",
              zIndex: 1500,
              cursor: "grabbing",
              transform: "rotate(2deg)",
              minWidth: "800px",
              width: "max-content",
              display: "flex",
              alignItems: "center",
            },
            "& .MuiDataGrid-row--dragging .MuiDataGrid-cell": {
              backgroundColor: "var(--md-sys-color-primary-container) !important",
              color: "var(--md-sys-color-on-primary-container) !important",
              fontWeight: "500",
              padding: "12px 16px",
              fontSize: "0.875rem",
              flex: "1 1 0",
              minWidth: "150px",
              maxWidth: "200px",
              textAlign: "left",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            },
            "& .MuiDataGrid-row--dragging .MuiDataGrid-cell:first-of-type": {
              backgroundColor: "var(--md-sys-color-primary) !important",
              color: "var(--md-sys-color-on-primary) !important",
              fontWeight: "600",
              minWidth: "120px",
            },
            "& .MuiDataGrid-row.MuiDataGrid-row--moving": {
              background: "var(--md-sys-color-primary-container)",
              boxShadow: "0 4px 16px 0 var(--md-sys-color-shadow)",
              opacity: 0.7,
              border: "2px dashed var(--md-sys-color-primary)",
              zIndex: 1400,
            },
            "& .MuiDataGrid-row--dropTarget": {
              borderTop: "4px solid var(--md-sys-color-primary)",
              background: "var(--md-sys-color-primary-container)",
            },
            ...columnHeaderStyles,
            "& .MuiDataGrid-columnHeader": {
              height: "48px !important",
              minHeight: "48px !important",
              maxHeight: "48px !important",
              cursor: "grab",
              transition: "box-shadow 0.2s, background 0.2s",
              "&:hover": {
                backgroundColor: "var(--md-sys-color-surface-variant)",
                boxShadow: "0 2px 8px var(--md-sys-color-shadow)",
              },
            },
            ...toolbarContainerStyles(),
            ...emptyStateStyles(!!rows.length),
          }}
        />
      </Box>
    </div>
  );
};
