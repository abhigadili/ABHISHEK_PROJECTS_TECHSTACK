import { Box } from "@mui/material";
import {
    DataGridPro as DataTable,
    GridColDef,
} from "@mui/x-data-grid-pro";
import React, { useState, useCallback, useMemo, useRef, useEffect } from "react";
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

// --- Checkbox Data Table Component ---
interface CheckboxDataGridProps {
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
    // Selection props
    onRowSelectionChange?: (selectedRows: any[]) => void;
    getRowId?: (row: any) => string | number;
    // Active row props
    onRowClick?: (params: any) => void;
    selectedRow?: number | string | null;
}

export const CheckboxDataGrid: React.FC<CheckboxDataGridProps> = ({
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
    onRowSelectionChange,
    getRowId = (row: any) => row.id || row._id || JSON.stringify(row),
    onRowClick,
    selectedRow = null,
}) => {
    const { paginationModel, setPaginationModel } = useDataGridPagination(10);

    // State for tracking the clicked/active row
    const [activeRowId, setActiveRowId] = useState<number | string | null>(selectedRow);

    // Update active row when selectedRow prop changes
    useEffect(() => {
        setActiveRowId(selectedRow);
    }, [selectedRow]);

    // Ensure there's always one active row on initial load
    useEffect(() => {
        if (!activeRowId && rows.length > 0) {
            // Only set first row as active if no active row exists (initial load)
            setActiveRowId(getRowId(rows[0]));
        }
    }, [rows, getRowId, activeRowId]);

    // Memoize the row ID mapping for better performance
    const rowIdMap = useMemo(() => {
        const map = new Map();
        rows.forEach((row, index) => {
            const id = getRowId(row);
            map.set(id, { row, index });
        });
        return map;
    }, [rows, getRowId]);

    // Debounce timer ref to prevent rapid-fire updates
    const debounceTimerRef = useRef<number | null>(null);

    // Optimized function to handle row selection changes with debouncing
    const handleSelectionChange = useCallback((selectionModel: any) => {
        if (!onRowSelectionChange) return;

        // Clear existing timer
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        // Debounce the selection change to prevent rapid-fire updates
        debounceTimerRef.current = setTimeout(() => {
            let selectedIds: any[] = [];

            // Handle different selection model formats efficiently
            if (Array.isArray(selectionModel)) {
                selectedIds = selectionModel;
            } else if (selectionModel && typeof selectionModel === 'object') {
                if (selectionModel.ids) {
                    selectedIds = Array.isArray(selectionModel.ids) ? selectionModel.ids : Array.from(selectionModel.ids);
                } else if (selectionModel.length !== undefined) {
                    selectedIds = Array.from(selectionModel);
                }
            }

            // Use the pre-computed map for O(1) lookups instead of O(n) filtering
            const selectedRows = selectedIds
                .map(id => rowIdMap.get(id))
                .filter(Boolean)
                .map(({ row }) => row);

            onRowSelectionChange(selectedRows);
        }, 50); // 50ms debounce delay
    }, [onRowSelectionChange, rowIdMap]);

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, []);

    // Handle row clicks - always set as active row
    const handleRowClick = useCallback(
        (params: any) => {
            // Always set clicked row as active
            setActiveRowId(params.id);
            onRowClick?.(params);
        },
        [onRowClick]
    );

    // Row className handler - only highlights the active row
    const getCustomRowClassName = useCallback(
        (params: any) => {
            const isActive = params.id === activeRowId;

            let className = '';

            // Only highlight the active row (clicked row)
            if (isActive) {
                className += ' row-selected';
            }

            return className.trim();
        },
        [activeRowId]
    );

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
                    checkboxSelection
                    onRowSelectionModelChange={handleSelectionChange}
                    onRowClick={handleRowClick}
                    getRowId={getRowId}
                    getRowClassName={getCustomRowClassName}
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
                        "& .MuiDataGrid-row": {
                            "&:hover": {
                                backgroundColor: "var(--md-sys-color-surface-container-low)",
                            },
                            // Active row (clicked row) - single highlight style
                            "&.row-selected": {
                                backgroundColor: "var(--md-sys-color-surface-container-low)",
                                "&:hover": {
                                    backgroundColor: "var(--md-sys-color-surface-container-low)",
                                },
                                "& .MuiDataGrid-cell": {
                                    backgroundColor: "var(--md-sys-color-surface-container-low)",
                                },
                            },
                        },
                        ...columnHeaderStyles,
                        ...cellPaddingStyles,
                        ...emptyStateStyles(!!rows.length),
                        ...toolbarContainerStyles(),
                    }}
                />
            </Box>
        </div>
    );
};
