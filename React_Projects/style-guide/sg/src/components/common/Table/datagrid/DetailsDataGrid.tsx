import { Box, Typography } from "@mui/material";
import {
    DataGridPro as DataTable,
    GridColDef,
    GridRowId,
} from "@mui/x-data-grid-pro";
import React, { useState } from "react";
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

// Simple StatusChip component
const StatusChip: React.FC<{ status: string }> = ({ status }) => (
  <span
    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
      status === "active"
        ? "bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container]"
        : status === "inactive"
        ? "bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface]"
        : "bg-[--md-sys-color-warning-container] text-[--md-sys-color-on-warning-container]"
    }`}
  >
    {status}
  </span>
);

// Simple TagChips component
const TagChips: React.FC<{ tags: string[] }> = ({ tags }) => (
  <div className="flex flex-wrap gap-1">
    {tags?.map((tag, index) => (
      <span
        key={index}
        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container]"
      >
        {tag}
      </span>
    ))}
  </div>
);

// --- Details On Demand Data Table Component ---
interface DetailsDataGridProps {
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

export const DetailsDataGrid: React.FC<DetailsDataGridProps> = ({
  title = "Member Detailed Summary",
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
  const [expandableExpanded, setExpandableExpanded] = useState<Set<GridRowId>>(
    new Set()
  );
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
          getDetailPanelContent={({ row }) => (
            <Box
              sx={{
                p: 3,
                display: "flex",
                flexDirection: "column",
                gap: 1,
                backgroundColor: "var(--md-sys-color-surface-container)",
                borderTop: "1px solid var(--md-sys-color-outline-variant)",
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {row.businessName}
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                <Box
                  sx={{
                    maxWidth: 220,
                    minWidth: 120,
                    flex: "1 1 180px",
                    wordBreak: "break-word",
                  }}
                >
                  <Typography variant="subtitle2">Email</Typography>
                  <Typography variant="body2">{row.contactEmail}</Typography>
                </Box>
                <Box
                  sx={{
                    maxWidth: 220,
                    minWidth: 120,
                    flex: "1 1 180px",
                    wordBreak: "break-word",
                  }}
                >
                  <Typography variant="subtitle2">Status</Typography>
                  <StatusChip status={row.status} />
                </Box>
                <Box
                  sx={{
                    maxWidth: 220,
                    minWidth: 120,
                    flex: "1 1 180px",
                    wordBreak: "break-word",
                  }}
                >
                  <Typography variant="subtitle2">Plan</Typography>
                  <Typography variant="body2">{row.plan}</Typography>
                </Box>
                <Box
                  sx={{
                    maxWidth: 220,
                    minWidth: 120,
                    flex: "1 1 180px",
                    wordBreak: "break-word",
                  }}
                >
                  <Typography variant="subtitle2">Location</Typography>
                  <Typography variant="body2">{row.location}</Typography>
                </Box>
                <Box
                  sx={{
                    maxWidth: 220,
                    minWidth: 120,
                    flex: "1 1 180px",
                    wordBreak: "break-word",
                  }}
                >
                  <Typography variant="subtitle2">Manager</Typography>
                  <Typography variant="body2">{row.accountManager}</Typography>
                </Box>
                <Box
                  sx={{
                    maxWidth: 220,
                    minWidth: 120,
                    flex: "1 1 180px",
                    wordBreak: "break-word",
                  }}
                >
                  <Typography variant="subtitle2">Tags</Typography>
                  <TagChips tags={row.tags} />
                </Box>
                <Box
                  sx={{
                    maxWidth: 220,
                    minWidth: 120,
                    flex: "1 1 180px",
                    wordBreak: "break-word",
                  }}
                >
                  <Typography variant="subtitle2">Last Activity</Typography>
                  <Typography variant="body2">
                    {row.lastActivity
                      ? new Date(row.lastActivity).toLocaleDateString()
                      : ""}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    maxWidth: 220,
                    minWidth: 120,
                    flex: "1 1 180px",
                    wordBreak: "break-word",
                  }}
                >
                  <Typography variant="subtitle2">Programs</Typography>
                  <Typography variant="body2">{row.programsCount}</Typography>
                </Box>
                <Box
                  sx={{
                    maxWidth: 220,
                    minWidth: 120,
                    flex: "1 1 180px",
                    wordBreak: "break-word",
                  }}
                >
                  <Typography variant="subtitle2">API Calls</Typography>
                  <Typography variant="body2">{row.apiCalls}</Typography>
                </Box>
              </Box>
            </Box>
          )}
          getDetailPanelHeight={() => 220}
          onDetailPanelExpandedRowIdsChange={setExpandableExpanded}
          onRowClick={(params) => {
            setExpandableExpanded((prev) => {
              const newSet = new Set(prev);
              if (newSet.has(params.id)) {
                newSet.delete(params.id);
              } else {
                newSet.add(params.id);
              }
              return newSet;
            });
          }}
          sx={{
            ...baseDataGridStyles,
            ...cellFocusStyles,
            ...cellStyles,
            "& .MuiDataGrid-row:hover .MuiDataGrid-cell": {
              backgroundColor: "var(--md-sys-color-surface-container-low)",
              '[data-theme="dark"] &': {
                backgroundColor: "var(--md-sys-color-primary-container-lowest)",
              },
            },
            "& .MuiDataGrid-row": {
              backgroundColor: "var(--md-sys-color-surface-container-lowest)",
              cursor: "pointer",
              transition: "box-shadow 0.2s, background 0.2s",
              "&:hover": {
                backgroundColor: "var(--md-sys-color-primary-container)",
                boxShadow: "0 4px 12px var(--md-sys-color-shadow)",
              },
            },
            ...columnHeaderStyles,
            ...cellPaddingStyles,
            ...emptyStateStyles(!!rows.length),
            '& .MuiDataGrid-cell[data-field="actions"]': {
              justifyContent: "flex-start",
            },
            ...toolbarContainerStyles(),
          }}
          detailPanelExpandedRowIds={expandableExpanded}
        />
      </Box>
    </div>
  );
};
