import {
    Box,
    Checkbox,
    Collapse,
    IconButton,
    Table as MuiTable,
    Skeleton,
    styled,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    TableSortLabel
} from '@mui/material';
import {
    ChevronDown,
    ChevronRight,
    MoreVertical,
    RefreshCw,
    Search,
    X,
    Copy
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';

import { Button } from '../Button';
import { Select } from '../Select';
import { TextField } from '../TextField';
import { Tooltip } from '../Tooltip/Tooltip';

// Types
export type TableVariant = 'basic' | 'striped' | 'bordered' | 'compact' | 'elevated' | 'minimal';
export type TableSize = 'small' | 'medium' | 'large';
export type SortDirection = 'asc' | 'desc' | null;

export interface TableColumn<T = any> {
  id: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  width?: string | number;
  minWidth?: string | number;
  align?: 'left' | 'center' | 'right';
  render?: (value: any, row: T, index: number) => React.ReactNode;
  accessor?: keyof T | ((row: T) => any);
  sticky?: boolean;
  resizable?: boolean;
  copy?: boolean;
}

export interface TableFilter {
  id: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'number';
  options?: { value: string; label: string; icon?: React.ReactNode }[];
  value?: any;
  placeholder?: string;
}

export interface TableAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick: (selectedRows: any[]) => void;
  variant?: 'filled' | 'tonal' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'error' | 'warning' | 'success';
  disabled?: boolean | ((selectedRows: any[]) => boolean);
}

export interface RowAction<T = any> {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick: (row: T) => void;
  color?: 'primary' | 'secondary' | 'error' | 'warning' | 'success';
  disabled?: boolean | ((row: T) => boolean);
  divider?: boolean;
}

export interface TableProps<T = any> {
  // Data
  data: T[];
  columns: TableColumn<T>[];

  // Appearance
  variant?: TableVariant;
  size?: TableSize;
  className?: string;
  stickyHeader?: boolean;

  // Features
  sortable?: boolean;
  filterable?: boolean;
  searchable?: boolean;
  selectable?: boolean;
  expandable?: boolean;

  // Pagination
  pagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];

  // Actions
  actions?: TableAction[];
  rowActions?: RowAction<T>[];
  onRowClick?: (row: T, index: number) => void;
  onRowDoubleClick?: (row: T, index: number) => void;

  // Selection
  selectedRows?: T[];
  onSelectionChange?: (selectedRows: T[]) => void;
  getRowId?: (row: T) => string | number;

  // Expansion
  expandedRows?: (string | number)[];
  onExpandedChange?: (expandedRows: (string | number)[]) => void;
  renderExpandedContent?: (row: T) => React.ReactNode;

  // Filtering
  filters?: TableFilter[];
  onFiltersChange?: (filters: TableFilter[]) => void;
  globalFilter?: string;
  onGlobalFilterChange?: (filter: string) => void;

  // Sorting
  sortBy?: string;
  sortDirection?: SortDirection;
  onSortChange?: (sortBy: string, direction: SortDirection) => void;

  // Loading & Empty States
  loading?: boolean;
  emptyState?: React.ReactNode;
  emptyMessage?: string;

  // Header & Footer
  title?: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
  showHeader?: boolean;

  // Real-time
  realtime?: boolean;
  refreshInterval?: number;
  onRefresh?: () => void;

  // Status
  statusIndicator?: boolean;
  lastUpdated?: Date;

  // Row highlighting
  activeRowId?: string | number | null;
  onActiveRowChange?: (rowId: string | number | null) => void;
  highlightField?: keyof T; // Field name that indicates if row should be highlighted (e.g., 'highlight')
}

// Styled Components
const StyledTableContainer = styled(TableContainer, {
  shouldForwardProp: (prop) => prop !== 'tableVariant'
})<{ tableVariant: TableVariant }>(({ tableVariant }) => ({
  borderRadius: '4px',
  border: '1px solid var(--md-sys-color-outline-variant)',
  boxShadow: tableVariant === 'elevated' ? '0 2px 8px var(--md-sys-color-shadow)' : 'none',
  backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
  overflow: 'auto',
  maxHeight: '70vh',

  '& .MuiTable-root': {
    minWidth: 650,
  },
}));

const StyledTableRow = styled(TableRow, {
  shouldForwardProp: (prop) => prop !== 'tableVariant' && prop !== 'clickable' && prop !== 'borderHighlighted' && prop !== 'backgroundHighlighted'
})<{ tableVariant: TableVariant; clickable?: boolean; borderHighlighted?: boolean; backgroundHighlighted?: boolean }>(({ tableVariant, clickable, borderHighlighted, backgroundHighlighted }) => ({
  cursor: clickable ? 'pointer' : 'default',
  position: 'relative',

  '&:nth-of-type(even)': {
    backgroundColor: tableVariant === 'striped' ? 'var(--md-sys-color-surface-container-lowest)' : 'transparent',
  },

  '&:hover': {
    backgroundColor: clickable ? 'var(--md-sys-color-surface-container-low)' : 'transparent',
  },

  '&.Mui-selected': {
    backgroundColor: 'var(--md-sys-color-primary-container)',
    '&:hover': {
      backgroundColor: 'var(--md-sys-color-primary-container)',
    },
  },

  // Background highlight (interactive, only one row at a time)
  ...(backgroundHighlighted && {
    backgroundColor: 'var(--md-sys-color-surface-container-low)',
    '&:hover': {
      backgroundColor: 'var(--md-sys-color-surface-container-low)',
    },
  }),

  // Border highlight (non-interactive, can be multiple rows)
  ...(borderHighlighted && {
    borderLeft: '4px solid var(--md-sys-color-primary)',
  }),
}));

const StyledTableCell = styled(TableCell, {
  shouldForwardProp: (prop) => prop !== 'tableVariant' && prop !== 'tableSize'
})<{ tableVariant: TableVariant; tableSize: TableSize }>(({ tableVariant, tableSize }) => ({
  borderBottom: tableVariant === 'minimal' ? 'none' : '1px solid var(--md-sys-color-outline-variant)',
  padding: tableSize === 'small' ? '8px 12px' : tableSize === 'large' ? '20px 16px' : '16px',
  color: 'var(--md-sys-color-on-surface)',
  fontSize: '0.875rem',
}));

const StyledTableHeadCell = styled(TableCell, {
  shouldForwardProp: (prop) => prop !== 'tableVariant' && prop !== 'tableSize'
})<{ tableVariant: TableVariant; tableSize: TableSize }>(({ tableVariant, tableSize }) => ({
  borderBottom: tableVariant === 'minimal' ? '2px solid var(--md-sys-color-outline)' : '1px solid var(--md-sys-color-outline-variant)',
  padding: tableSize === 'small' ? '8px 12px' : tableSize === 'large' ? '20px 16px' : '16px',
  color: 'var(--md-sys-color-on-surface-variant)',
  fontWeight: 600,
  fontSize: '0.813rem',
  textTransform: 'none' as const,
  letterSpacing: '0.25px',
  backgroundColor: 'var(--md-sys-color-surface-container-high)',
}));

const TableHeader = styled('div')({
  padding: '20px 24px',
  borderBottom: '1px solid var(--md-sys-color-outline-variant)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
});

const TableFilters = styled('div')({
  padding: '16px 24px',
  borderBottom: '1px solid var(--md-sys-color-outline-variant)',
  display: 'flex',
  gap: '16px',
  alignItems: 'center',
  flexWrap: 'wrap',
  backgroundColor: 'var(--md-sys-color-surface)',
});

const TableActions = styled('div')({
  padding: '16px 24px',
  borderBottom: '1px solid var(--md-sys-color-outline-variant)',
  display: 'flex',
  gap: '12px',
  alignItems: 'center',
});

const StatusIndicator = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '8px 16px',
  backgroundColor: 'var(--md-sys-color-surface-container)',
  borderRadius: '4px',
  fontSize: '0.875rem',
  color: 'var(--md-sys-color-on-surface-variant)',
});

export function Table<T = any>({
  data,
  columns,
  variant = 'basic',
  size = 'medium',
  className,
  stickyHeader = false,
  sortable = true,
  filterable = false,
  searchable = false,
  selectable = false,
  expandable = false,
  pagination = true,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [5, 10, 25, 50],
  actions = [],
  rowActions = [],
  onRowClick,
  onRowDoubleClick,
  selectedRows = [],
  onSelectionChange,
  getRowId = (row: T) => JSON.stringify(row).slice(0, 10),
  expandedRows = [],
  onExpandedChange,
  renderExpandedContent,
  filters = [],
  onFiltersChange,
  globalFilter = '',
  onGlobalFilterChange,
  sortBy,
  sortDirection,
  onSortChange,
  loading = false,
  emptyState,
  emptyMessage = 'No data available',
  title,
  subtitle,
  headerActions,
  showHeader = true,
  realtime = false,
  refreshInterval = 30000,
  onRefresh,
  statusIndicator = false,
  lastUpdated,
  activeRowId,
  onActiveRowChange,
  highlightField,
  ...props
}: TableProps<T>) {
  // State
  const [internalSortBy, setInternalSortBy] = useState<string | undefined>(sortBy);
  const [internalSortDirection, setInternalSortDirection] = useState<SortDirection>(sortDirection || null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [internalFilters, setInternalFilters] = useState<TableFilter[]>(filters);
  const [internalGlobalFilter, setInternalGlobalFilter] = useState(globalFilter);
  const [internalActiveRowId, setInternalActiveRowId] = useState<string | number | null>(activeRowId || null);


  // Real-time updates
  useEffect(() => {
    if (realtime && onRefresh) {
      const interval = setInterval(onRefresh, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [realtime, onRefresh, refreshInterval]);

  // Memoized filtered and sorted data
  const processedData = useMemo(() => {
    let result = [...data];

    // Apply global filter
    if (internalGlobalFilter) {
      result = result.filter(row =>
        columns.some(column => {
          const value = column.accessor
            ? typeof column.accessor === 'function'
              ? column.accessor(row)
              : row[column.accessor]
            : row[column.id as keyof T];
          return String(value).toLowerCase().includes(internalGlobalFilter.toLowerCase());
        })
      );
    }

    // Apply column filters
    internalFilters.forEach(filter => {
      if (filter.value !== undefined && filter.value !== '') {
        result = result.filter(row => {
          const column = columns.find(col => col.id === filter.id);
          if (!column) return true;

          const value = column.accessor
            ? typeof column.accessor === 'function'
              ? column.accessor(row)
              : row[column.accessor]
            : row[column.id as keyof T];

          switch (filter.type) {
            case 'text':
              return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
            case 'select':
              return value === filter.value;
            default:
              return true;
          }
        });
      }
    });

    // Apply sorting
    if (internalSortBy) {
      const column = columns.find(col => col.id === internalSortBy);
      if (column) {
        result.sort((a, b) => {
          const aValue = column.accessor
            ? typeof column.accessor === 'function'
              ? column.accessor(a)
              : a[column.accessor]
            : a[column.id as keyof T];
          const bValue = column.accessor
            ? typeof column.accessor === 'function'
              ? column.accessor(b)
              : b[column.accessor]
            : b[column.id as keyof T];

          if (aValue < bValue) return internalSortDirection === 'asc' ? -1 : 1;
          if (aValue > bValue) return internalSortDirection === 'asc' ? 1 : -1;
          return 0;
        });
      }
    }

    return result;
  }, [data, columns, internalGlobalFilter, internalFilters, internalSortBy, internalSortDirection]);

  // Paginated data
  const paginatedData = useMemo(() => {
    if (!pagination) return processedData;
    const start = page * pageSize;
    return processedData.slice(start, start + pageSize);
  }, [processedData, page, pageSize, pagination]);

  // Handlers
  const handleSort = (columnId: string) => {
    const isCurrentSort = internalSortBy === columnId;
    let newDirection: SortDirection = 'asc';

    if (isCurrentSort) {
      newDirection = internalSortDirection === 'asc' ? 'desc' : internalSortDirection === 'desc' ? null : 'asc';
    }

    setInternalSortBy(newDirection ? columnId : undefined);
    setInternalSortDirection(newDirection);
    onSortChange?.(columnId, newDirection);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      // Select ALL filtered items (across all pages)
      const newSelection = [...selectedRows];
      processedData.forEach(row => {
        if (!isSelected(row)) {
          newSelection.push(row);
        }
      });
      onSelectionChange?.(newSelection);
    } else {
      // Deselect ALL filtered items
      const newSelection = selectedRows.filter(selectedRow => 
        !processedData.some(filteredRow => getRowId(filteredRow) === getRowId(selectedRow))
      );
      onSelectionChange?.(newSelection);
    }
  };

  const handleSelectRow = (row: T, checked: boolean) => {
    const rowId = getRowId(row);
    let newSelection;

    if (checked) {
      newSelection = [...selectedRows, row];
    } else {
      newSelection = selectedRows.filter(r => getRowId(r) !== rowId);
    }

    onSelectionChange?.(newSelection);
  };

  const handleExpandRow = (row: T) => {
    const rowId = getRowId(row);
    const newExpanded = expandedRows.includes(rowId)
      ? expandedRows.filter(id => id !== rowId)
      : [...expandedRows, rowId];
    onExpandedChange?.(newExpanded);
  };


  const handleFilterChange = (filterId: string, value: any) => {
    const newFilters = internalFilters.map(filter =>
      filter.id === filterId ? { ...filter, value } : filter
    );
    setInternalFilters(newFilters);
    onFiltersChange?.(newFilters);
  };

  const isSelected = (row: T) => {
    const rowId = getRowId(row);
    const isSelectedResult = selectedRows.some(r => getRowId(r) === rowId);    
    return isSelectedResult;
  };

  const isExpanded = (row: T) => {
    const rowId = getRowId(row);
    return expandedRows.includes(rowId);
  };

  // Handle row click for highlighting
  const handleRowClick = (row: T, index: number) => {
    const rowId = getRowId(row);
    setInternalActiveRowId(rowId);
    onActiveRowChange?.(rowId);
    onRowClick?.(row, index);
  };

  // Check if row should have border highlight (non-interactive, based on highlight field)
  const hasBorderHighlight = (row: T) => {
    return highlightField && Boolean(row[highlightField]);
  };

  // Check if row should have background highlight (interactive, based on active state)
  const hasBackgroundHighlight = (row: T) => {
    const rowId = getRowId(row);
    return rowId === internalActiveRowId;
  };

  // Copy to clipboard function
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  // Loading skeleton
  if (loading) {
    return (
      <StyledTableContainer tableVariant={variant} className={className}>
        {showHeader && (title || subtitle || headerActions) && (
          <TableHeader>
            <div>
              {title && <Skeleton width={200} height={28} />}
              {subtitle && <Skeleton width={300} height={20} sx={{ mt: 1 }} />}
            </div>
          </TableHeader>
        )}
        <MuiTable stickyHeader={stickyHeader}>
          <TableHead>
            <TableRow>
              {selectable && <StyledTableHeadCell tableVariant={variant} tableSize={size} padding="checkbox" />}
              {expandable && <StyledTableHeadCell tableVariant={variant} tableSize={size} />}
              {columns.map(column => (
                <StyledTableHeadCell key={column.id} tableVariant={variant} tableSize={size}>
                  <Skeleton width={100} height={20} />
                </StyledTableHeadCell>
              ))}
              {rowActions.length > 0 && <StyledTableHeadCell tableVariant={variant} tableSize={size} />}
            </TableRow>
          </TableHead>
          <TableBody>
            {Array.from({ length: pageSize }).map((_, index) => (
              <StyledTableRow key={index} tableVariant={variant}>
                {selectable && <StyledTableCell tableVariant={variant} tableSize={size} padding="checkbox" />}
                {expandable && <StyledTableCell tableVariant={variant} tableSize={size} />}
                {columns.map(column => (
                  <StyledTableCell key={column.id} tableVariant={variant} tableSize={size}>
                    <Skeleton width="80%" height={20} />
                  </StyledTableCell>
                ))}
                {rowActions.length > 0 && <StyledTableCell tableVariant={variant} tableSize={size} />}
              </StyledTableRow>
            ))}
          </TableBody>
        </MuiTable>
      </StyledTableContainer>
    );
  }

  return (
    <StyledTableContainer tableVariant={variant} className={className} {...props}>
      {/* Header */}
      {showHeader && (title || subtitle || headerActions) && (
        <TableHeader>
          <div>
            {title && (
              <h2 className="text-xl font-semibold text-[--md-sys-color-on-surface] mb-1">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-sm text-[--md-sys-color-on-surface-variant]">
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {statusIndicator && (
              <StatusIndicator>
                <div className="w-2 h-2 bg-[--md-sys-color-success] rounded-full" />
                {realtime ? 'Live' : 'Updated'}
                {lastUpdated && ` ${lastUpdated.toLocaleTimeString()}`}
              </StatusIndicator>
            )}
            {onRefresh && (
              <Button
                variant="text"
                size="medium"
                leftIcon={<RefreshCw className="w-4 h-4" />}
                onClick={onRefresh}
              >
                Refresh
              </Button>
            )}
            {headerActions}
          </div>
        </TableHeader>
      )}

      {/* Global Search & Filters */}
      {(searchable || filterable) && (
        <TableFilters>
          {searchable && (
            <TextField
              id="global-search"
              label="Search"
              value={internalGlobalFilter}
              onChange={(e) => {
                setInternalGlobalFilter(e.target.value);
                onGlobalFilterChange?.(e.target.value);
              }}
              placeholder="Search across all columns..."
              prefix={<Search className="w-4 h-4" />}
              className="min-w-[300px]"
            />
          )}

          {filterable && internalFilters.map(filter => (
            <div key={filter.id}>
              {filter.type === 'select' ? (
                <Select
                  id={filter.id}
                  label={filter.label}
                  options={filter.options || []}
                  value={filter.value || ''}
                  onChange={(value) => handleFilterChange(filter.id, value)}
                  className="min-w-[150px]"
                />
              ) : (
                <TextField
                  id={filter.id}
                  label={filter.label}
                  type={filter.type === 'number' ? 'number' : 'text'}
                  value={filter.value || ''}
                  onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                  placeholder={filter.placeholder}
                  className="min-w-[150px]"
                />
              )}
            </div>
          ))}

          {(internalGlobalFilter || internalFilters.some(f => f.value)) && (
            <Button
              variant="text"
              size="medium"
              leftIcon={<X className="w-4 h-4" />}
              onClick={() => {
                setInternalGlobalFilter('');
                setInternalFilters(filters.map(f => ({ ...f, value: undefined })));
                onGlobalFilterChange?.('');
                onFiltersChange?.(filters.map(f => ({ ...f, value: undefined })));
              }}
            >
              Clear
            </Button>
          )}
        </TableFilters>
      )}

      {/* Bulk Actions */}
      {selectedRows.length > 0 && actions.length > 0 && (
        <TableActions>
          <span className="text-sm text-[--md-sys-color-on-surface-variant]">
            {selectedRows.length} selected
          </span>
          {actions.map(action => (
            <Button
              key={action.id}
              variant={action.variant || 'tonal'}
              size="medium"
              leftIcon={action.icon}
              onClick={() => action.onClick(selectedRows)}
              disabled={
                typeof action.disabled === 'function'
                  ? action.disabled(selectedRows)
                  : action.disabled
              }
            >
              {action.label}
            </Button>
          ))}
        </TableActions>
      )}

      {/* Table */}
      <MuiTable stickyHeader={stickyHeader}>
        <TableHead>
          <TableRow>
            {selectable && (
              <StyledTableHeadCell tableVariant={variant} tableSize={size} padding="checkbox">
                <Tooltip
                  title={
                    processedData.length > 0 && processedData.every(row => isSelected(row))
                      ? "Deselect All"
                      : "Select All"
                  }
                  placement="top"
                >
                  <Checkbox
                    indeterminate={
                      processedData.length > 0 && 
                      processedData.some(row => isSelected(row)) && 
                      !processedData.every(row => isSelected(row))
                    }
                    checked={processedData.length > 0 && processedData.every(row => isSelected(row))}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    disableRipple
                  />
                </Tooltip>
              </StyledTableHeadCell>
            )}

            {expandable && (
              <StyledTableHeadCell tableVariant={variant} tableSize={size} style={{ width: 48 }} />
            )}

            {columns.map(column => (
              <StyledTableHeadCell
                key={column.id}
                tableVariant={variant}
                tableSize={size}
                align={column.align}
                style={{
                  width: column.width,
                  minWidth: column.minWidth,
                  position: column.sticky ? 'sticky' : 'static',
                  left: column.sticky ? 0 : 'auto',
                  zIndex: column.sticky ? 10 : 'auto',
                }}
              >
                {sortable && column.sortable !== false ? (
                  <TableSortLabel
                    active={internalSortBy === column.id}
                    direction={internalSortBy === column.id ? (internalSortDirection as 'asc' | 'desc') : 'asc'}
                    onClick={() => handleSort(column.id)}
                    sx={{
                      color: 'var(--md-sys-color-on-surface-variant)',
                      '&:hover': {
                        color: 'var(--md-sys-color-primary)',
                      },
                      '&.Mui-active': {
                        color: 'var(--md-sys-color-primary)',
                      },
                      '& .MuiTableSortLabel-icon': {
                        color: 'var(--md-sys-color-primary)',
                      },
                    }}
                  >
                    {column.label}
                  </TableSortLabel>
                ) : (
                  column.label
                )}
              </StyledTableHeadCell>
            ))}

            {rowActions.length > 0 && (
              <StyledTableHeadCell tableVariant={variant} tableSize={size} style={{ width: rowActions.length * 50 + 16 }} />
            )}
          </TableRow>
        </TableHead>

        <TableBody>
          {paginatedData.length === 0 ? (
            <TableRow>
              <StyledTableCell
                tableVariant={variant}
                tableSize={size}
                colSpan={
                  columns.length +
                  (selectable ? 1 : 0) +
                  (expandable ? 1 : 0) +
                  (rowActions.length > 0 ? 1 : 0)
                }
                align="center"
                sx={{ py: 8 }}
              >
                {emptyState || (
                  <div className="text-center">
                    <p className="text-[--md-sys-color-on-surface-variant] mb-2">
                      {emptyMessage}
                    </p>
                  </div>
                )}
              </StyledTableCell>
            </TableRow>
          ) : (
            paginatedData.map((row, index) => {
              const rowId = getRowId(row);
              const selected = isSelected(row);
              const expanded = isExpanded(row);

              return (
                <React.Fragment key={rowId}>
                  <StyledTableRow
                    tableVariant={variant}
                    selected={selected}
                    clickable={!!onRowClick}
                    borderHighlighted={hasBorderHighlight(row)}
                    backgroundHighlighted={hasBackgroundHighlight(row)}
                    onClick={() => handleRowClick(row, index)}
                    onDoubleClick={() => onRowDoubleClick?.(row, index)}
                  >
                    {selectable && (
                      <StyledTableCell tableVariant={variant} tableSize={size} padding="checkbox">
                        <Checkbox
                          checked={selected}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleSelectRow(row, e.target.checked);
                          }}
                          disableRipple
                        />
                      </StyledTableCell>
                    )}

                    {expandable && (
                      <StyledTableCell tableVariant={variant} tableSize={size}>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExpandRow(row);
                          }}
                          disableRipple
                        >
                          {expanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </IconButton>
                      </StyledTableCell>
                    )}

                    {columns.map(column => {
                      const value = column.accessor
                        ? typeof column.accessor === 'function'
                          ? column.accessor(row)
                          : row[column.accessor]
                        : row[column.id as keyof T];

                      return (
                        <StyledTableCell
                          key={column.id}
                          tableVariant={variant}
                          tableSize={size}
                          align={column.align}
                          style={{
                            width: column.width,
                            minWidth: column.minWidth,
                            position: column.sticky ? 'sticky' : 'static',
                            left: column.sticky ? 0 : 'auto',
                            zIndex: column.sticky ? 10 : 'auto',
                          }}
                        >
                          {column.copy ? (
                            <div className="flex items-center gap-2">
                              <span className="flex-1">{column.render ? column.render(value, row, index) : String(value || '')}</span>
                              <Button
                                variant="text"
                                size="icon"
                                iconVariant="standard"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  copyToClipboard(String(value || ''));
                                }}
                                className="opacity-70 hover:opacity-100 transition-opacity"
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                          ) : (
                            column.render ? column.render(value, row, index) : String(value || '')
                          )}
                        </StyledTableCell>
                      );
                    })}

                    {rowActions.length > 0 && (
                      <StyledTableCell tableVariant={variant} tableSize={size}>
                        <div className="flex items-center gap-1">
                          {rowActions.map((action, index) => {
                            const isDisabled = typeof action.disabled === 'function'
                              ? action.disabled(row)
                              : Boolean(action.disabled);

                            return (
                              <Tooltip
                                key={action.id}
                                title={action.label}
                                placement="top"
                              >
                                <IconButton
                                  size="medium"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    action.onClick(row);
                                  }}
                                  disabled={isDisabled}
                                  className={`h-10 w-10 ${
                                    isDisabled 
                                      ? 'opacity-50 cursor-not-allowed' 
                                      : 'hover:bg-[--md-sys-color-surface-container]'
                                  }`}
                                  disableRipple
                                >
                                  {action.icon || <MoreVertical className="w-5 h-5" />}
                                </IconButton>
                              </Tooltip>
                            );
                          })}
                        </div>
                      </StyledTableCell>
                    )}
                  </StyledTableRow>

                  {expandable && expanded && renderExpandedContent && (
                    <TableRow>
                      <StyledTableCell
                        tableVariant={variant}
                        tableSize={size}
                        colSpan={
                          columns.length +
                          (selectable ? 1 : 0) +
                          (expandable ? 1 : 0) +
                          (rowActions.length > 0 ? 1 : 0)
                        }
                        sx={{ py: 0, border: 0 }}
                      >
                        <Collapse in={expanded} timeout="auto" unmountOnExit>
                          <Box sx={{ p: 2 }}>
                            {renderExpandedContent(row)}
                          </Box>
                        </Collapse>
                      </StyledTableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              );
            })
          )}
        </TableBody>
      </MuiTable>

      {/* Pagination */}
      {pagination && processedData.length > 0 && (
        <TablePagination
          component="div"
          count={processedData.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={pageSize}
          onRowsPerPageChange={(e) => {
            setPageSize(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={pageSizeOptions}
          sx={{
            borderTop: '1px solid var(--md-sys-color-outline-variant)',
            color: 'var(--md-sys-color-on-surface)',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            '& .MuiTablePagination-toolbar': {
              justifyContent: 'flex-end',
            },
            '& .MuiTablePagination-spacer': {
              flex: 'none',
            },
          }}
        />
      )}

    </StyledTableContainer>
  );
}