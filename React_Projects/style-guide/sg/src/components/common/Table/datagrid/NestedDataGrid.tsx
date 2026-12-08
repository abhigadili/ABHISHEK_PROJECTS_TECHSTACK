import { Box } from "@mui/material";
import {
  DataGridPro as DataTable,
  GridColDef,
  GridRowId,
} from "@mui/x-data-grid-pro";
import React, { useCallback, useMemo, useState } from "react";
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

// Extended GridColDef to support triggerClickAction
export type ExtendedGridColDef = GridColDef & {
  triggerClickAction?: (row: any, value: any) => void;
};

// --- Nested Data Table Component ---
interface NestedDataGridProps {
  title?: string;
  description?: string;
  rows: any[];
  columns: ExtendedGridColDef[];
  nestedColumns: ExtendedGridColDef[];
  getNestedRows: (parentRow: any) => any[];
  showNestedTable?: boolean;
  isRowExpandNeeded?: (row: any) => boolean | undefined | null;
  showFilters?: boolean;
  showColumnFilters?: boolean;
  disableColumnFilters?: boolean;
  disableToolbar?: boolean;
  disableColumnReordering?: boolean;
  disableColumnSorting?: boolean;
  disableColumnResizing?: boolean;
  className?: string;
  emptyRowsMessage?: string;
}

export const NestedDataGrid: React.FC<NestedDataGridProps> = ({
  title = "Nested Data Table",
  description,
  rows,
  columns,
  nestedColumns,
  getNestedRows,
  showNestedTable = true,
  isRowExpandNeeded,
  showFilters = true,
  showColumnFilters = true,
  disableColumnFilters = true,
  disableToolbar = false,
  disableColumnReordering = false,
  disableColumnSorting = false,
  disableColumnResizing = false,
  className = "",
  emptyRowsMessage,
}) => {
  const [expandedRows, setExpandedRows] = useState<Set<GridRowId>>(new Set());
  const { paginationModel, setPaginationModel } = useDataGridPagination(10);

  // Process columns to handle triggerClickAction
  const processedColumns = useMemo(() => {
    return columns.map((col) => {
      if (col.triggerClickAction) {
        const originalRender = col.renderCell;
        return {
          ...col,
          renderCell: (params: any) => {
            const cellContent = originalRender ? originalRender(params) : params.value;
            return (
              <Box
                onClick={(e) => {
                  e.stopPropagation();
                  col.triggerClickAction?.(params.row, params.value);
                }}
                sx={{
                  cursor: 'pointer',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {cellContent}
              </Box>
            );
          },
        } as GridColDef;
      }
      return col as GridColDef;
    });
  }, [columns]);

  // Process nested columns to handle triggerClickAction
  const processedNestedColumns = useMemo(() => {
    return nestedColumns.map((col) => {
      if (col.triggerClickAction) {
        const originalRender = col.renderCell;
        return {
          ...col,
          renderCell: (params: any) => {
            const cellContent = originalRender ? originalRender(params) : params.value;
            return (
              <Box
                onClick={(e) => {
                  e.stopPropagation();
                  col.triggerClickAction?.(params.row, params.value);
                }}
                sx={{
                  cursor: 'pointer',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  '&:hover': {
                    textDecoration: 'underline',
                    color: 'var(--md-sys-color-primary)',
                  },
                }}
              >
                {cellContent}
              </Box>
            );
          },
        } as GridColDef;
      }
      return col as GridColDef;
    });
  }, [nestedColumns]);

  // Check if a row should be expandable
  const shouldRowBeExpandable = (row: any) => {
    // If showNestedTable is false, no rows are expandable
    if (!showNestedTable) return false;

    // Scenario 1: if showNestedTable = true and isRowExpandNeeded = false, do not show expanded table
    if (isRowExpandNeeded && typeof isRowExpandNeeded === 'function' && isRowExpandNeeded(row) === false) {
      return false;
    }

    // Scenario 2: if showNestedTable = true and (isRowExpandNeeded = true/undefined/null/not defined OR expandedRows.length === 0)
    // then show expanded table if we toggle/selected that row
    // If isRowExpandNeeded is not defined (undefined/null) or returns true, allow expansion
    // Also allow if expandedRows is empty (initial state) - this allows any row to be expandable initially
    if (isRowExpandNeeded === undefined || isRowExpandNeeded === null) {
      return true;
    }

    // If isRowExpandNeeded is a function and returns true, allow expansion
    if (typeof isRowExpandNeeded === 'function' && isRowExpandNeeded(row) === true) {
      return true;
    }

    // If expandedRows is empty, allow expansion (initial state)
    if (expandedRows.size === 0) {
      return true;
    }

    return false;
  };

  // Handle row click for expansion - optimized for performance
  const handleRowClick = useCallback((params: any) => {
    if (!shouldRowBeExpandable(params.row)) return;

    setExpandedRows((prev) => {
      const hasId = prev.has(params.id);
      if (hasId) {
        const newSet = new Set(prev);
        newSet.delete(params.id);
        return newSet;
      } else {
        const newSet = new Set(prev);
        newSet.add(params.id);
        return newSet;
      }
    });
  }, [shouldRowBeExpandable]);

  const getNestedTableHeight = (nestedRows: any[]) => {
    return [100, 115, 165, 216, 270, 320][nestedRows.length] || 320;
  };

  const getDetailPanelTotalHeight = (nestedRows: any[]) => {
    const tableHeight = getNestedTableHeight(nestedRows);
    return tableHeight + 36;
  };

  const customSlots = useMemo(() => {
    if (!emptyRowsMessage) return undefined;

    return {
      noRowsOverlay: () => (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
          }}
        >
          <span style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            {emptyRowsMessage}
          </span>
        </Box>
      ),
    };
  }, [emptyRowsMessage]);

  return (
    <div className={className}>
      <Box sx={{ width: "100%", overflowY: 'hidden' }}>
        <DataTable
          className="nested-datatable"
          rows={rows}
          columns={processedColumns}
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
            toolbar: () => <DataGridToolbar title={title} description={description} showColumnFilters={showColumnFilters} />,
            ...(customSlots || {}),
          } : (customSlots || {})}
          getRowId={(row) => row.id}
          getDetailPanelHeight={({ row }) => {
            if (!shouldRowBeExpandable(row)) return 0;
            const nestedRows = getNestedRows(row);
            return getDetailPanelTotalHeight(nestedRows);
          }}
          onDetailPanelExpandedRowIdsChange={setExpandedRows}
          onRowClick={handleRowClick}
          detailPanelExpandedRowIds={expandedRows}
          getRowClassName={(params) => {
            return shouldRowBeExpandable(params.row) ? 'expandable-row' : '';
          }}

          {...(showNestedTable && {
            getDetailPanelContent: ({ row }: any) => {
              if (!shouldRowBeExpandable(row)) return null;

              const nestedRows = getNestedRows(row);
              const nestedHeight = getNestedTableHeight(nestedRows);
              const useVirtualScroll = nestedRows.length > 5;
              return (
                <Box
                  sx={{
                    pt: 3,
                    pb: 3,
                    px: 4,
                    backgroundColor:
                      "var(--md-sys-color-surface-container-lowest)",
                    borderTop: "1px solid var(--md-sys-color-outline-variant)",
                    maxHeight: getDetailPanelTotalHeight(nestedRows),
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    width: "100%"
                  }}
                >
                  <DataTable
                    rows={nestedRows}
                    columns={processedNestedColumns}
                    rowHeight={40}
                    density="comfortable"
                    disableRowSelectionOnClick
                    disableColumnMenu
                    hideFooter
                    pagination={false}
                    autoHeight={!useVirtualScroll}
                    getRowId={(row) => row.id}
                    sx={{
                      height: useVirtualScroll ? nestedHeight : "auto",
                      backgroundColor:
                        "var(--md-sys-color-surface-container-lowest)",
                      "& .MuiDataGrid-filler": { display: "none !important" },
                      "& .MuiDataGrid-columnHeaders": { borderTop: "none !important" },
                      "& .MuiDataGrid-virtualScroller": {
                        overflowX: "hidden !important",
                        overflowY: useVirtualScroll
                          ? "auto !important"
                          : "hidden !important"
                      },
                      width: "100%",
                      maxWidth: "100%"
                    }}
                    slots={{
                      noRowsOverlay: () => null
                    }}
                  />
                </Box>
              );
            }
          })}

          sx={{
            "& .MuiDataGrid-detailPanelToggleCell": {
              display: 'flex !important',
              alignItems: 'center !important',
              justifyContent: 'center !important',
              padding: '4px !important',
            },
            "& .MuiDataGrid-detailPanelToggleCell .MuiIconButton-root": {
              width: '32px !important',
              height: '32px !important',
              borderRadius: '50% !important',
              padding: '0 !important',
              margin: '4px !important',
              transition: 'background-color 0.2s',
              "&:hover": {
                backgroundColor: "var(--md-sys-color-surface-container-low) !important",
              },
              "& .MuiTouchRipple-root": {
                borderRadius: '50% !important',
              },
            },
            ...baseDataGridStyles,
            ...cellFocusStyles,
            ...cellStyles,
            "& .MuiDataGrid-row": {
              transition: "box-shadow 0.2s, background 0.2s",
              width: "100% !important",
            },
            "& .MuiDataGrid-row.expandable-row": {
              cursor: "pointer",
              "&:hover": {
                backgroundColor: "var(--md-sys-color-primary-container)",
                boxShadow: "0 4px 12px var(--md-sys-color-shadow)",
              },
            },
            "& .MuiDataGrid-row:not(.expandable-row):hover": {
              backgroundColor: "var(--md-sys-color-surface-container-low)",
            },
            ...columnHeaderStyles,
            ...cellPaddingStyles,
            ...emptyStateStyles(!!rows.length),
            "& .MuiDataGrid-cell.MuiDataGrid-cell--textLeft > :last-child, .MuiDataGrid-cell.MuiDataGrid-cell--textCenter > :last-child, .MuiDataGrid-cell.MuiDataGrid-cell--textRight > :last-child": {
              display: "block",
              textOverflow: "ellipsis",
              overflow: "hidden",
              whiteSpace: "nowrap"
            },
            // Hide filler div to remove extra space after last column
            "& .MuiDataGrid-filler": {
              display: "none !important",
              width: "0 !important",
              minWidth: "0 !important",
              maxWidth: "0 !important",
            },
            // Ensure columns fill width properly
            "& .MuiDataGrid-columnHeadersInner": {
              width: "100% !important",
            },
            ...toolbarContainerStyles(),
          }}
        />
      </Box>
    </div>
  );
};
