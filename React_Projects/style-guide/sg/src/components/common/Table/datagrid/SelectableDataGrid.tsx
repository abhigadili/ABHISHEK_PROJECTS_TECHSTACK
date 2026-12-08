import { Box } from '@mui/material';
import { Button } from '../../Button';
import { Tooltip } from '../../Tooltip';
import { Checkbox } from '../../Checkbox';
import { Divider, IconButton, Typography, Tooltip as MuiTooltip } from '@mui/material';
import {
  DataGridPro as DataTable,
  GridColDef,
  GridRenderCellParams,
  GridRowParams,
  GridRowSelectionModel,
  GridSortModel,
} from "@mui/x-data-grid-pro";
import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import * as LucideIcons from 'lucide-react';
import { Copy, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { DataGridToolbar } from "./DataGridToolbar";
import { useDataGridPagination } from "./useDataGridPagination";
import {
  baseDataGridStyles,
  cellFocusStyles,
  columnHeaderStyles,
  cellPaddingStyles,
  toolbarContainerStyles,
  emptyStateStyles,
} from "./dataGridStyles";

export type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid-pro";

const copyToClipboard = async (text: string): Promise<void> => {
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    console.error('Failed to copy text: ', err);
  }
};

const truncateText = (text: string, maxLength?: number): { displayText: string; fullText: string } => {
  const fullText = String(text || '');

  if (!maxLength || fullText.length <= maxLength) {
    return { displayText: fullText, fullText };
  }

  return {
    displayText: fullText.substring(0, maxLength) + '…',
    fullText
  };
};

const formatted = (d: Date) => format(d, 'MMM dd, yyyy, hh:mm a');

// Create a reusable tooltip wrapper component
const CellTooltip: React.FC<{
  children: React.ReactElement;
  text: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  column: EnhancedColumnConfig<any>;
  maxWidth?: number;
}> = React.memo(({ children, text, column, maxWidth = 400 }) => {
  const shouldShowTooltip = useMemo(() => {
    const fullText = String(text || '');

    if (column.ellipsisMaxLength) {
      return fullText.length > column.ellipsisMaxLength;
    }

    if (column.width) {
      const estimatedCharWidth = column.type === 'date' ? 6 : 8;
      const maxChars = Math.floor(((column.width ?? column.minWidth ?? 150) - 32) / estimatedCharWidth);
      return fullText.length > maxChars;
    }

    return false;
  }, [text, column.ellipsisMaxLength, column.width, column.minWidth, column.type]);

  if (!shouldShowTooltip) {
    return children;
  }

  return (
    <MuiTooltip
      title={text}
      slotProps={{
        tooltip: {
          sx: { maxWidth: `${maxWidth}px` }
        }
      }}
    >
      {children}
    </MuiTooltip>
  );
});

// Simplified content creator without tooltip logic
const createTruncatedContent = (
  text: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  column: EnhancedColumnConfig<any>,
  className: string = "font-medium text-center block",
): React.ReactNode => {
  const fullText = String(text || '');

  if (column.ellipsisMaxLength) {
    const { displayText } = truncateText(fullText, column.ellipsisMaxLength);
    return (
      <span className={className}>
        {displayText || '-'}
      </span>
    );
  }

  if (column.width) {
    const maxWidth = (column.width ?? column.minWidth ?? 150) - 32;
    return (
      <span
        className={className}
        style={{
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: `${maxWidth}px`,
          display: 'block',
          width: '100%'
        }}
      >
        {fullText || '-'}
      </span>
    );
  }

  return (
    <span className={className}>
      {fullText || '-'}
    </span>
  );
};

const getColumnRenderer = <T extends Record<string, unknown>>(
  column: EnhancedColumnConfig<T>,
  handlers: ActionHandlers<T> = {} as ActionHandlers<T>,
  onNavigate?: (path: string, linkPath: string | undefined) => void,
  router?: (path: string) => void,
  iconSize: 'small' | 'medium' | 'large' = 'large',
  customStatusRenderer?: (status: string) => React.ReactNode,
  isFirstColumn: boolean = false
) => {
  const getIconSizeClass = (size: 'small' | 'medium' | 'large') => {
    switch (size) {
      case 'small': return 'h-4 w-4';
      case 'medium': return 'h-5 w-5';
      case 'large': return 'h-6 w-6';
      default: return 'h-6 w-6';
    }
  };

  const iconSizeClass = getIconSizeClass(iconSize);

  return (params: GridRenderCellParams) => {
    const { row, value } = params;
    let fieldValue = value || row[column.name];

    if (fieldValue && typeof fieldValue === 'object') {
      if (fieldValue.name) {
        fieldValue = fieldValue.name;
      } else if (fieldValue._id) {
        fieldValue = fieldValue._id;
      } else {
        fieldValue = JSON.stringify(fieldValue);
      }
    }

    if (column.type === 'actions' || column.actions) {
      const actionItems = column.actions || [];

      return (
        <div className="flex space-x-3 justify-start">
          {actionItems.map((action, index) => {
            const {
              name,
              label,
              iconname,
              clickHandler,
              toolTip,
              permissionCond,
              visible = true,
              disabled = false,
            } = action;

            if (!visible) return null;

            if (permissionCond && !permissionCond(row)) return null;

            const LucideIcon = iconname ? (LucideIcons as any)[iconname] : null;
            const isDisabled = typeof disabled === 'function' ? disabled(row) : disabled;

            return (
              <Tooltip key={index} title={toolTip || label}>
                <Button
                  onClick={isDisabled ? undefined : (e) => {
                    e.stopPropagation();
                    clickHandler(row);
                  }}
                  disabled={isDisabled}
                  size="icon"
                  iconVariant="standard"
                  iconShape="square"
                  aria-label={label}
                  className="!min-w-8 !h-8 !p-1"
                >
                  {LucideIcon && (
                    <LucideIcon
                      className={`${iconSizeClass}`}
                    />
                  )}
                </Button>
              </Tooltip>
            );
          })}
        </div>
      );
    }

    if (column.type === 'copy' || column.copy) {
      const tooltipText = column.tooltip || "Copy to clipboard";
      const isHostingPartner = row.isHostingPartner || (fieldValue && typeof fieldValue === 'object' && fieldValue.isHostingPartner);
      const content = (
        <div className="py-0.5">
          <div className="flex items-center space-x-2">
            <CellTooltip text={String(fieldValue)} column={column}>
              <span>{createTruncatedContent(String(fieldValue), column, "font-medium block")}</span>
            </CellTooltip>
            <Tooltip title={tooltipText}>
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  copyToClipboard(String(fieldValue));
                }}
              >
                <Copy className="h-4 w-4" />
              </IconButton>
            </Tooltip>
          </div>
          {isFirstColumn && isHostingPartner && (
            <div className="text-[--md-sys-color-primary] text-xs mt-0.5">
              (Hosting Partner)
            </div>
          )}
        </div>
      );
      return content;
    }

    if (column.type === 'routerLink' || column.routerLink) {
      const navigate = onNavigate || router || column.onNavigate;
      const isHostingPartner = row.isHostingPartner || (fieldValue && typeof fieldValue === 'object' && fieldValue.isHostingPartner);
      const content = (
        <div className="py-0.5">
          <Typography
            className="cursor-pointer text-[--md-sys-color-primary] hover:text-[--md-sys-color-primary] hover:opacity-80 transition-opacity font-medium"
            onClick={(e) => {
              e.stopPropagation();
              if (navigate) {
                navigate(String(fieldValue), column.linkPath);
              }
            }}
          >
            {createTruncatedContent(String(fieldValue), column, " font-medium block")}
          </Typography>
          {isFirstColumn && isHostingPartner && (
            <div className="text-[--md-sys-color-primary] text-xs mt-0.5">
              (Hosting Partner)
            </div>
          )}
        </div>
      );

      return (
        <CellTooltip text={String(fieldValue)} column={column}>
          {content}
        </CellTooltip>
      );
    }

    if (column.type === 'TextWithLabel') {
      const timestampField = column.timestampField || 'timestamp';
      const timestamp = row[timestampField];
      const isHostingPartner = row.isHostingPartner || (fieldValue && typeof fieldValue === 'object' && fieldValue.isHostingPartner);
      let displayValue = fieldValue;
      if (fieldValue && typeof fieldValue === 'object') {
        const stringValues = Object.values(fieldValue).filter(value =>
          typeof value === 'string' && value.trim() !== ''
        );
        if (stringValues.length > 0) {
          displayValue = stringValues[0];
        } else {
          displayValue = JSON.stringify(fieldValue);
        }
      } else if (typeof fieldValue === 'string' && fieldValue.trim() === '') {
        displayValue = null;
      }

      const content = (
        <div className="py-0.5">
          <div className="font-medium text-sm text-[--md-sys-color-on-surface]">
            {createTruncatedContent(String(displayValue), column, " font-medium block ")}
          </div>
          {isFirstColumn && isHostingPartner && (
            <div className="text-[--md-sys-color-primary] text-xs mt-0.5">
              (Hosting Partner)
            </div>
          )}
          {timestamp && (
            <div className="flex items-center text-[--md-sys-color-on-surface-variant] text-xs mt-0.5">
              <Clock className="h-3 w-3 mr-1 flex-shrink-0" />
              {createTruncatedContent(formatted(new Date(timestamp)), column, "")}
            </div>
          )}
        </div>
      );

      return (
        <CellTooltip text={String(displayValue)} column={column}>
          {content}
        </CellTooltip>
      );
    }

    if (column.type === 'nameWithTS') {
      const timestampField = column.timestampField || 'timestamp';
      const timestamp = row[timestampField];
      const isHostingPartner = row.isHostingPartner || (fieldValue && typeof fieldValue === 'object' && fieldValue.isHostingPartner);
      let displayValue = fieldValue;
      if (fieldValue && typeof fieldValue === 'object' && fieldValue.name) {
        displayValue = fieldValue.name;
      }
      const isClickable = column.clickable || column.routerLink;
      const linkPath = column.linkPath || column.link;

      const innerDiv = (
        <div
          className={`font-medium text-sm ${isClickable
            ? 'text-[--md-sys-color-primary] cursor-pointer hover:text-[--md-sys-color-primary] hover:opacity-80'
            : 'text-[--md-sys-color-on-surface]'
            }`}
          onClick={isClickable ? (e) => {
            e.stopPropagation();
            if (onNavigate && linkPath) {
              let finalPath = linkPath;
              if (fieldValue && typeof fieldValue === 'object' && fieldValue._id) {
                finalPath = finalPath.replace('{id}', fieldValue._id);
                finalPath = finalPath.replace('{name}', fieldValue.name || '');
              } else {
                finalPath = finalPath.replace('{id}', String(fieldValue));
                finalPath = finalPath.replace('{name}', String(fieldValue));
              }
              onNavigate(finalPath, linkPath);
            }
          } : undefined}
        >
          {createTruncatedContent(String(displayValue), column, " font-medium block")}
          {fieldValue && typeof fieldValue === 'object' && fieldValue._id && (
            <span className="text-xs text-[--md-sys-color-on-surface-variant] ml-1">({fieldValue._id})</span>
          )}
        </div>
      );

      const content = (
        <div className="py-0.5">
          <CellTooltip text={String(displayValue)} column={column}>
            {innerDiv}
          </CellTooltip>
          {isFirstColumn && isHostingPartner && (
            <div className="text-[--md-sys-color-primary] text-xs mt-0.5">
              (Hosting Partner)
            </div>
          )}
          {timestamp && (
            <div className="flex items-center text-[--md-sys-color-on-surface-variant] text-xs mt-0.5">
              <Clock className="h-3 w-3 mr-1 flex-shrink-0" />
              {createTruncatedContent(new Date(timestamp).toLocaleString(), column, "")}
            </div>
          )}
        </div>
      );

      return content;
    }

    if (column.type === 'status') {
      if (customStatusRenderer) {
        return customStatusRenderer(fieldValue);
      }

      if (fieldValue) {
        const content = (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] border-[--md-sys-color-outline-variant]">
            {createTruncatedContent(String(fieldValue), column, "truncate")}
          </span>
        );
        return (
          <CellTooltip text={String(fieldValue)} column={column}>
            {content}
          </CellTooltip>
        );
      }
      return <span className="font-medium text-center">-</span>;
    }

    if (column.type === 'fieldLabel') {
      const isChecked = typeof fieldValue === 'boolean' ? fieldValue : fieldValue === 'true';

      const isDisabled = typeof column.disableCheckbox === 'function'
        ? column.disableCheckbox(row)
        : column.disableCheckbox === true;

      return (
        <div className="flex items-center justify-center">
          <Checkbox
            id={`field-${column.name}-${row.id}`}
            checked={isChecked}
            disabled={isDisabled}
            onChange={(checked) => {
              if (column.onCheckboxChange) {
                column.onCheckboxChange(checked, row);
              }
            }}
            label={column.showCheckboxLabel ? column.label : ''}
          />
        </div>
      );
    }
    if (column.type === 'date') {
      if (fieldValue) {
        const dateString = new Date(fieldValue).toLocaleString();
        const content = (
          <span className="text-xs font-medium block">
            {createTruncatedContent(dateString, column, "truncate text-xs font-medium block")}
          </span>
        );
        return (
          <CellTooltip text={dateString} column={column}>
            {content}
          </CellTooltip>
        );
      }
      return <span className="text-xs font-medium text-center">-</span>;
    }

    if (column.type === 'number') {
      if (typeof fieldValue === 'number') {
        const numberString = fieldValue.toLocaleString();
        const content = (
          <span className="font-medium">
            {createTruncatedContent(numberString, column, "font-medium")}
          </span>
        );
        return (
          <CellTooltip text={numberString} column={column}>
            {content}
          </CellTooltip>
        );
      }
      return <span className="font-medium text-center">-</span>;
    }

    if (column.clickable || column.routerLink) {
      const linkPath = column.linkPath || column.link;
      const isHostingPartner = row.isHostingPartner || (fieldValue && typeof fieldValue === 'object' && fieldValue.isHostingPartner);
      const content = (
        <div className="py-0.5">
          <span
            className="truncate text-[--md-sys-color-primary] cursor-pointer hover:text-[--md-sys-color-primary] hover:opacity-80 transition-opacity font-medium"
            onClick={(e) => {
              e.stopPropagation();
              if (onNavigate && linkPath) {
                let finalPath = linkPath;
                if (fieldValue && typeof fieldValue === 'object' && fieldValue._id) {
                  finalPath = finalPath.replace('{id}', fieldValue._id);
                  finalPath = finalPath.replace('{name}', fieldValue.name || '');
                } else {
                  finalPath = finalPath.replace('{id}', String(fieldValue));
                  finalPath = finalPath.replace('{name}', String(fieldValue));
                }
                onNavigate(finalPath, linkPath);
              }
            }}
          >
            {createTruncatedContent(String(fieldValue), column, "truncate font-medium block")}
          </span>
          {isFirstColumn && isHostingPartner && (
            <div className="text-[--md-sys-color-primary] text-xs mt-0.5">
              (Hosting Partner)
            </div>
          )}
        </div>
      );

      return (
        <CellTooltip text={String(fieldValue)} column={column}>
          {content}
        </CellTooltip>
      );
    }

    const isHostingPartner = row.isHostingPartner || (fieldValue && typeof fieldValue === 'object' && fieldValue.isHostingPartner);
    const defaultContent = createTruncatedContent(String(fieldValue), column, "truncate font-medium text-center block");

    if (isFirstColumn && isHostingPartner) {
      return (
        <div className="py-0.5">
          <CellTooltip text={String(fieldValue)} column={column}>
            <span>{defaultContent}</span>
          </CellTooltip>
          <div className="text-[--md-sys-color-primary] text-xs mt-0.5">
            (Hosting Partner)
          </div>
        </div>
      );
    }

    return (
      <CellTooltip text={String(fieldValue)} column={column}>
        <span>{defaultContent}</span>
      </CellTooltip>
    );
  };
};


export interface EnhancedColumnConfig<T extends Record<string, unknown> = Record<string, unknown>> {
  name: string;
  label: string;
  type?: 'actions' | 'copy' | 'routerLink' | 'nameWithTS' | 'string' | 'number' | 'date' | 'status' | 'TextWithLabel' | 'fieldLabel';
  copy?: boolean;
  routerLink?: boolean;
  clickable?: boolean;
  linkPath?: string;
  link?: string;
  width?: number;
  flex?: number;
  minWidth?: number;
  align?: 'left' | 'center' | 'right';
  headerAlign?: 'left' | 'center' | 'right';
  sortable?: boolean;
  filterable?: boolean;
  ellipsisMaxLength?: number;
  tooltip?:string;
  actions?: Array<{
    name: string;
    label: string;
    iconname: string;
    clickHandler: (row: T) => void;
    toolTip?: string;
    permissionCond?: (row: T) => boolean;
    visible?: boolean;
    disabled?: boolean | ((row: T) => boolean);
  }>;
  onNavigate?: (path: string) => void;
  timestampField?: string;
  onCheckboxChange?: (checked: boolean, row: T) => void;
  disableCheckbox?: boolean | ((row: T) => boolean);
  showCheckboxLabel?: boolean;
  icon?: React.ReactNode;
}

interface ActionHandlers<T extends Record<string, unknown> = Record<string, unknown>> {
  [key: string]: (row: T) => void;
}

interface SelectableDataGridProps<T extends Record<string, unknown> = Record<string, unknown>> {
  title?: string;
  description?: string;
  rows: T[];
  columns: GridColDef[] | EnhancedColumnConfig<T>[];

  checkboxSelection?: boolean;
  rowSelectionModel?: GridRowSelectionModel;
  onRowSelectionModelChange?: (newSelectionModel: GridRowSelectionModel) => void;
  onRowClick?: (params: GridRowParams) => void;
  selectedRow?: number | string | null;

  sortModel?: GridSortModel;
  onSortModelChange?: (model: GridSortModel) => void;

  showPagination?: boolean;
  paginationModel?: { page: number; pageSize: number };
  onPaginationModelChange?: (model: { page: number; pageSize: number }) => void;
  pageSizeOptions?: number[];
  initialPageSize?: number;
  showFilters?: boolean;
  showColumnFilters?: boolean;
  disableColumnFilters?: boolean;
  disableToolbar?: boolean;
  disableColumnReordering?: boolean;
  disableColumnSorting?: boolean;
  disableColumnResizing?: boolean;

  iconSize?: 'small' | 'medium' | 'large';

  className?: string;
  rowHeight?: number;
  getRowClassName?: (params: GridRowParams) => string;

  loading?: boolean;
  autoHeight?: boolean;

  actions?: Array<{
    name: string;
    label: string;
    iconname: string;
    clickHandler: (row: T) => void;
    toolTip?: string;
    permissionCond?: (row: T) => boolean;
    visible?: boolean;
  }>;
  handlers?: ActionHandlers<T>;
  onNavigate?: (path: string) => void;
  router?: (path: string) => void;
  customStatusRenderer?: (status: string) => React.ReactNode;
  hideRowSelectionCSS?: boolean;
}

/**
 * SelectableDataGrid - Enhanced data table with centralized rendering logic
 *
 * This component handles common data presentation logic internally, eliminating the need
 * for consuming components to implement repetitive renderCell or conditional rendering code.
 *
 * Features:
 * - Type-driven column rendering (actions, copy, routerLink, nameWithTS, date, number, status, lastUpdatedBy)
 * - Automatic column configuration mapping
 * - Centralized action handling
 * - Router link styling with navigation
 * - Copy functionality with clipboard integration
 * - Status badges with color coding
 * - Config-driven extensibility
 *
 * @example
 * // Simple usage with enhanced column config
 * <SelectableDataGrid
 *   columns={[
 *     { name: 'id', label: 'ID', type: 'number', width: 80 },
 *     { name: 'email', label: 'Email', type: 'copy' },
 *     { name: 'name', label: 'Name', type: 'routerLink' },
 *     { name: 'createdAt', label: 'Created', type: 'date' },
 *     { name: 'actions', label: 'Actions', type: 'actions', actions: [
 *       { name: 'edit', label: 'Edit', iconname: 'SquarePen', clickHandler: handleEdit },
 *       { name: 'delete', label: 'Delete', iconname: 'Trash2', clickHandler: handleDelete }
 *     ]}
 *   ]}
 *   rows={data}
 *   onNavigate={(path) => navigate(path)}
 * />
 */
export const SelectableDataGrid = <T extends Record<string, unknown> = Record<string, unknown>>({
  title = "Advanced Data Table",
  description,
  rows = [],
  columns = [],

  checkboxSelection = false,
  rowSelectionModel,
  onRowSelectionModelChange,
  onRowClick,
  selectedRow = null,

  showFilters = true,
  showColumnFilters = true,
  disableColumnFilters = true,
  disableToolbar = false,
  disableColumnReordering = false,
  disableColumnSorting = false,
  disableColumnResizing = false,

  iconSize = 'large',

  className = "",
  getRowClassName,

  loading = false,

  actions = [],
  handlers = {},
  hideRowSelectionCSS = true,
  onNavigate,
  router,
  customStatusRenderer,

}: SelectableDataGridProps<T>) => {
  const { paginationModel: basicPagination, setPaginationModel: setBasicPagination } = useDataGridPagination(5);

  const handlePaginationModelChange = useCallback(
    (model: { page: number; pageSize: number }) => {
      setBasicPagination(model);
    },
    []
  );

  const validPaginationModel = useMemo(() => {
    if (!basicPagination || typeof basicPagination.page !== 'number' || typeof basicPagination.pageSize !== 'number') {
      return { page: 0, pageSize: 5 };
    }
    return basicPagination;
  }, [basicPagination]);

  const [activeRowId, setActiveRowId] = useState<number | string | null>(selectedRow);

  const processedRows = useMemo(() => {
    if (!rows || rows.length === 0) {
      return [];
    }
    try {
      return rows.map((row, index) => ({
        ...row,
        id: (row.id || row._id || index) as string | number,
      }));
    } catch (error) {
      console.error('Error processing rows:', error);
      return [];
    }
  }, [rows]);

  const rowIdMap = useMemo(() => {
    const map = new Map();
    processedRows.forEach((row, index) => {
      const id = row.id;
      map.set(id, { row, index });
    });
    return map;
  }, [processedRows]);

  const debounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setActiveRowId(hideRowSelectionCSS ? selectedRow : null);
  }, [selectedRow]);

  useEffect(() => {
    if (!activeRowId && processedRows.length > 0) {
      setActiveRowId(hideRowSelectionCSS ? processedRows[0].id : null);
    }
  }, [processedRows]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleRowClick = useCallback(
    (params: GridRowParams) => {
      setActiveRowId(hideRowSelectionCSS ? params.id : null);
      onRowClick?.(params);
    },
    [onRowClick, hideRowSelectionCSS]
  );

  const handleRowSelectionChange = useCallback(
    (newSelectionModel: GridRowSelectionModel) => {
      if (!onRowSelectionModelChange) return;

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        if (newSelectionModel && typeof newSelectionModel === 'object' && newSelectionModel.ids) {
          const selectedIds = Array.from(newSelectionModel.ids);
          if (selectedIds.length > 0) {
            const lastSelectedId = selectedIds[selectedIds.length - 1];
            setActiveRowId(hideRowSelectionCSS ? lastSelectedId : null);
          }
        }

        onRowSelectionModelChange(newSelectionModel);
      }, 50);
    },
    [onRowSelectionModelChange, hideRowSelectionCSS]
  );

  const getCustomRowClassName = useCallback(
    (params: GridRowParams) => {
      const baseClassName = getRowClassName?.(params) || '';
      const isActive = params.id === activeRowId;

      let className = baseClassName;

      if (isActive) {
        className += ' row-selected';
      }

      return className.trim();
    },
    [getRowClassName, activeRowId]
  );


  const processedColumns = useMemo(() => {
    if (!columns || columns.length === 0) {
      return [];
    }

    return columns.map((column, index) => {
      const isEnhancedConfig = 'name' in column && 'label' in column;
      const isFirstColumn = index === 0;

      if (isEnhancedConfig) {
        const enhancedColumn = column as EnhancedColumnConfig;

        const muiColumn: GridColDef = {
          field: enhancedColumn.name,
          headerName: enhancedColumn.label,
          width: enhancedColumn.width,
          flex: enhancedColumn.flex,
          minWidth: enhancedColumn.minWidth,
          align: enhancedColumn.align,
          headerAlign: enhancedColumn.headerAlign,
          sortable: enhancedColumn.sortable !== false,
          filterable: enhancedColumn.filterable !== false,
          renderCell: getColumnRenderer(enhancedColumn, handlers, onNavigate, router, iconSize, customStatusRenderer, isFirstColumn),
        };

        if (enhancedColumn.type === 'nameWithTS') {
          muiColumn.sortComparator = (v1, v2, param1, param2) => {
            const name1 = typeof v1 === 'object' && v1?.name ? v1.name : String(v1);
            const name2 = typeof v2 === 'object' && v2?.name ? v2.name : String(v2);
            return name1.localeCompare(name2);
          };
        } else if (enhancedColumn.type === 'string' && enhancedColumn.name === 'partner') {
          muiColumn.sortComparator = (v1, v2, param1, param2) => {
            const name1 = typeof v1 === 'object' && v1?.name ? v1.name : String(v1);
            const name2 = typeof v2 === 'object' && v2?.name ? v2.name : String(v2);
            return name1.localeCompare(name2);
          };
        }

        if (enhancedColumn.type === 'actions' || enhancedColumn.actions) {
          muiColumn.type = 'actions';
          muiColumn.sortable = false;
          muiColumn.filterable = false;
          muiColumn.headerAlign = 'left' as const;
          muiColumn.align = 'left' as const;

          const actionCount = enhancedColumn.actions?.length ?? 0;

          const buttonWidth = 40; // 32px (min-w-8) + 8px (p-1 padding)
          const gap = 8; // space-x-2 (0.5rem = 8px)
          const cellPadding = 32; // 16px left + 16px right

          const dynamicWidth =
            (buttonWidth * actionCount) + (gap * Math.max(0, actionCount - 1)) + cellPadding;

          // Add extra buffer to ensure no cutoff
          muiColumn.width = Math.max(dynamicWidth, 250);
          muiColumn.minWidth = Math.max(dynamicWidth, 250);
          muiColumn.flex = 0;
        }

        return muiColumn;
      } else {
        const muiColumn = column as GridColDef;

        if (muiColumn.field === 'actions') {
          return {
            ...muiColumn,
            headerAlign: 'left' as const,
            align: 'left' as const,
            renderCell: (params: GridRenderCellParams) => {
              if (muiColumn.renderCell) {
                return muiColumn.renderCell(params);
              }

              const actionItems = params.row.actions || [];

              const getIconSizeClass = (size: 'small' | 'medium' | 'large') => {
                switch (size) {
                  case 'small': return 'h-4 w-4';
                  case 'medium': return 'h-5 w-5';
                  case 'large': return 'h-6 w-6';
                  default: return 'h-6 w-6';
                }
              };

              const iconSizeClass = getIconSizeClass(iconSize);

              return (
                <div className="flex space-x-3 justify-start">
                  {Array.isArray(actionItems) && actionItems.map((action: any, index: number) => {
                    const {
                      iconname,
                      toolTip,
                      clickHandler,
                      handler,
                      visible = true,
                      disabled = false,
                    } = action;

                    if (!visible) return null;

                    const LucideIcon = iconname ? (LucideIcons as any)[iconname] : null;
                    const isDisabled = typeof disabled === 'function' ? disabled(params.row) : disabled;

                    return (
                      <Tooltip key={index} title={toolTip || ''}>
                        <Button
                          onClick={isDisabled ? undefined : (e) => {
                            e.stopPropagation();
                            if (typeof handler === 'function') {
                              handler(params.row);
                            } else if (clickHandler && typeof window !== 'undefined') {
                              const globalHandler = (window as any)[clickHandler];
                              if (typeof globalHandler === 'function') {
                                globalHandler(params.row);
                              }
                            }
                          }}
                          disabled={isDisabled}
                          size="icon"
                          iconVariant="standard"
                          iconShape="circle"
                          aria-label={toolTip || 'Action'}
                        >
                          {LucideIcon && (
                            <LucideIcon
                              className={`${iconSizeClass}`}
                            />
                          )}
                        </Button>
                      </Tooltip>
                    );
                  })}
                </div>
              );
            }
          };
        }

        return muiColumn;
      }
    });
  }, [columns, iconSize, handlers, onNavigate, router]);

  const tableSlots = useMemo(() => {
    const slots: Record<string, React.FC> = {};

    if (!disableToolbar && showFilters) {
      slots.toolbar = () => <DataGridToolbar title={title} description={description} showColumnFilters={showColumnFilters} />;
    }

    slots.noRowsOverlay = () => (
      <div className="flex items-center justify-center h-full text-[--md-sys-color-on-surface-variant] text-sm font-semibold italic">
        No results found!
      </div>
    );

    slots.noResultsOverlay = () => (
      <div className="flex items-center justify-center h-full text-[--md-sys-color-on-surface-variant] text-sm font-semibold italic">
        No results found!
      </div>
    );

    return slots;
  }, [disableToolbar, showFilters, title, description, showColumnFilters]);

  return (
    <div className={className}>
      <Box sx={{ width: "100%" }}>
          <DataTable
            rows={processedRows}
            columns={processedColumns}
            rowHeight={64}
            autoHeight
            density="comfortable"
            getRowHeight={() => 64}
            disableRowSelectionOnClick={true}
            disableColumnMenu={disableColumnFilters || !showColumnFilters}
            showToolbar={!disableToolbar && showFilters}
            pageSizeOptions={[5, 10, 20]}
            paginationModel={validPaginationModel}
            onPaginationModelChange={handlePaginationModelChange}
            pagination
            hideFooter={false}
            hideFooterSelectedRowCount={true}
            disableColumnReorder={disableColumnReordering}
            disableColumnSorting={disableColumnSorting}
            disableColumnResize={disableColumnResizing}
            checkboxSelection={checkboxSelection}
            loading={loading}
            rowSelectionModel={checkboxSelection ? rowSelectionModel : undefined}
            onRowSelectionModelChange={checkboxSelection ? handleRowSelectionChange : undefined}
            onRowClick={handleRowClick}

            initialState={{
              pagination: {
                paginationModel: validPaginationModel,
              },
            }}

            slots={tableSlots}

            getRowClassName={getCustomRowClassName}

            sx={{
              ...baseDataGridStyles,
              border: "1px solid var(--md-sys-color-outline-variant)",
              "& .MuiDataGrid-root": {
                border: "none",
              },
              "& .MuiDataGrid-virtualScroller": {
                overflow: "auto !important",
                width: "102% !important",
              },
              "& .MuiDataGrid-virtualScrollerContent": {
                height: "auto !important",
              },
              ...emptyStateStyles(!!processedRows.length),

              ...cellFocusStyles,
              "& .MuiDataGrid-columnHeader--sortable:hover": {
                backgroundColor: "var(--md-sys-color-surface-container-low)",
                transition: "background-color 0.2s",
              },

              "& .MuiDataGrid-row": {
                height: "64px !important",
                minHeight: "64px !important",
                maxHeight: "64px !important",
                transition: "background-color 0.2s ease-in-out",
                width: "100%",
                "&.row-selected": {
                  backgroundColor: "var(--md-sys-color-surface-container-low)",
                  height: "64px !important",
                  minHeight: "64px !important",
                  maxHeight: "64px !important",
                  transition: "background-color 0.2s ease-in-out",
                  "&:hover": {
                    backgroundColor: "var(--md-sys-color-surface-container-low)",
                  },
                  "& .MuiDataGrid-cell": {
                    backgroundColor: "var(--md-sys-color-surface-container-low)",
                    height: "64px !important",
                    minHeight: "64px !important",
                    maxHeight: "64px !important",
                    transition: "background-color 0.2s ease-in-out",
                  },
                },
              }, "& .MuiDataGrid-cellEmpty": {
                display: "none !important",
              },
              "& .MuiDataGrid-cell": {
                backgroundColor: "var(--md-sys-color-surface-container-lowest)",
                alignItems: "center",
                display: "flex",
                color: "var(--md-sys-color-on-surface)",
                fontSize: "0.875rem",
                padding: "8px 16px",
                borderBottom: "none",
                height: "64px !important",
                minHeight: "64px !important",
                maxHeight: "64px !important",
                marginLeft: "-1px",
                boxSizing: "border-box",
              },

              "& .MuiDataGrid-columnHeaders": {
                height: "48px !important",
                minHeight: "48px !important",
                maxHeight: "48px !important",
                borderTop: "1px solid var(--md-sys-color-outline-variant)",
                borderBottom: "1px solid var(--md-sys-color-outline-variant)",
              },

              "& .MuiDataGrid-columnHeader": {
                height: "48px !important",
                minHeight: "48px !important",
                maxHeight: "48px !important",
                color: "var(--md-sys-color-on-surface)",
                fontWeight: 600,
                padding: "0 16px",
                boxSizing: "border-box",
                "&.MuiDataGrid-columnHeader--sorted": {
                  backgroundColor: "var(--md-sys-color-surface-container-low)",
                  "& .MuiDataGrid-sortIcon": {
                    opacity: 1,
                  },
                },
              },

              "& .MuiDataGrid-columnHeaderTitle": {
                fontSize: "0.813rem",
                fontWeight: 600,
                color: "var(--md-sys-color-on-surface)",
                overflow: "hidden",
                textOverflow: "ellipsis",
              },

              "& .MuiDataGrid-cell:first-of-type": {
                paddingLeft: 16,
              },
              "& .MuiDataGrid-cell:last-of-type": {
                paddingRight: 16,
              },

              "& .MuiDataGrid-cell:last-of-type[data-field='actions']": {
                paddingRight: "16px !important",
              },

              "& .MuiDataGrid-cell[data-field='actions']": {
                minWidth: "250px !important",
                width: "auto !important",
                maxWidth: "none !important",
                overflow: "visible !important",
                overflowX: "visible !important",
                justifyContent: "flex-start !important",
                paddingRight: "16px !important",
                paddingLeft: "16px !important",
                boxSizing: "border-box",
                flexShrink: 0,
                "& > div": {
                  overflow: "visible !important",
                  width: "100%",
                },
                "& .MuiButton-root": {
                  minWidth: "32px",
                  height: "32px",
                  padding: "4px",
                  flexShrink: 0,
                  "& .MuiSvgIcon-root": {
                    fontSize: "16px",
                  },
                },
              },

              "& .MuiDataGrid-filler": {
                display: "none !important",
              },

              "& .MuiDataGrid-columnHeader[data-field='actions']": {
                justifyContent: "flex-start !important",
                textAlign: "left !important",
              },

              "& .MuiDataGrid-cell[data-field='integrationDetails']": {
                "& > div": {
                  lineHeight: "1.2",
                  "& > div:first-child": {
                    marginBottom: "2px",
                  },
                  "& > div:last-child": {
                    marginTop: "2px",
                  },
                },
              },

              ...toolbarContainerStyles(),

              "& .MuiDataGrid-footerContainer": {
                backgroundColor: "var(--md-sys-color-surface-container-lowest)",
                color: "var(--md-sys-color-on-surface)",
              },

              "& .MuiDataGrid-columnHeader[data-field='__check__']": {
                minWidth: "80px",
                maxWidth: "80px",
                width: "80px",
              },

              "& .MuiDataGrid-cell[data-field='__check__']": {
                minWidth: "80px",
                maxWidth: "80px",
                width: "80px",
                padding: "0 8px",
                justifyContent: "center",
              },

              "& .MuiCheckbox-root": {
                color: "var(--md-sys-color-primary)",
                "&.Mui-checked": {
                  color: "var(--md-sys-color-primary)",
                },
              },

              "& .MuiDataGrid-sortIcon": {
                color: "var(--md-sys-color-primary)",
                fontSize: "16px",
                opacity: 0.8,
              },

              "& .MuiDataGrid-filterIcon": {
                color: "var(--md-sys-color-primary)",
                fontSize: "16px",
              },

              "& .MuiDataGrid-menuIcon": {
                color: "var(--md-sys-color-on-surface)",
              },
              "& .MuiDataGrid-overlayWrapper": {
                position: "fixed !important",
                top: 30,
                left: 0,
                right: 0,
                bottom: 0,
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 4,
                pointerEvents: "none",
                visibility: "visible",
                opacity: 1,
              },
              "& .MuiDataGrid-overlay": {
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                zIndex: 5,
                pointerEvents: "auto",
                visibility: "visible",
                opacity: 1,
                color: "var(--md-sys-color-on-surface-variant)",
              },
              "& .MuiDataGrid-overlayWrapperInner": {
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                visibility: "visible",
                opacity: 1,
              },
            }}
          />
      </Box>
    </div>
  );
};

export default SelectableDataGrid;
