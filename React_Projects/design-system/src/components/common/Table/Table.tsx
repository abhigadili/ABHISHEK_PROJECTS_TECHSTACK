import React, { useState, useMemo, useEffect } from 'react';
import {
  Table as MuiTable,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Checkbox,
  IconButton,
  Chip,
  Avatar,
  Skeleton,
  Collapse,
  Box,
  styled,
  alpha,
  Paper,
  Menu,
  MenuItem
} from '@mui/material';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  ChevronDown, 
  ChevronRight,
  Download,
  Plus,
  Trash2,
  Edit,
  Eye,
  RefreshCw,
  X
} from 'lucide-react';
import { Button } from '../Button';
import { TextField } from '../TextField';
import { Select } from '../Select';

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
}

// Styled Components
const StyledTableContainer = styled(TableContainer, {
  shouldForwardProp: (prop) => prop !== 'tableVariant'
})<{ tableVariant: TableVariant }>(({ theme, tableVariant }) => ({
  borderRadius: tableVariant === 'elevated' ? '16px' : '12px',
  border: tableVariant === 'bordered' ? '1px solid var(--md-sys-color-outline-variant)' : 'none',
  boxShadow: tableVariant === 'elevated' ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
  backgroundColor: 'var(--md-sys-color-surface)',
  overflow: 'hidden',
  
  '& .MuiTable-root': {
    minWidth: 650,
  },
}));

const StyledTableRow = styled(TableRow, {
  shouldForwardProp: (prop) => prop !== 'tableVariant' && prop !== 'clickable'
})<{ tableVariant: TableVariant; clickable?: boolean }>(({ theme, tableVariant, clickable }) => ({
  cursor: clickable ? 'pointer' : 'default',
  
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
}));

const StyledTableCell = styled(TableCell, {
  shouldForwardProp: (prop) => prop !== 'tableVariant' && prop !== 'tableSize'
})<{ tableVariant: TableVariant; tableSize: TableSize }>(({ theme, tableVariant, tableSize }) => ({
  borderBottom: tableVariant === 'minimal' ? 'none' : '1px solid var(--md-sys-color-outline-variant)',
  padding: tableSize === 'small' ? '8px 12px' : tableSize === 'large' ? '20px 16px' : '16px',
  color: 'var(--md-sys-color-on-surface)',
  fontSize: tableSize === 'small' ? '14px' : '16px',
}));

const StyledTableHeadCell = styled(TableCell, {
  shouldForwardProp: (prop) => prop !== 'tableVariant' && prop !== 'tableSize'
})<{ tableVariant: TableVariant; tableSize: TableSize }>(({ theme, tableVariant, tableSize }) => ({
  borderBottom: tableVariant === 'minimal' ? '2px solid var(--md-sys-color-outline)' : '1px solid var(--md-sys-color-outline-variant)',
  padding: tableSize === 'small' ? '8px 12px' : tableSize === 'large' ? '20px 16px' : '16px',
  color: 'var(--md-sys-color-on-surface-variant)',
  fontWeight: 600,
  fontSize: tableSize === 'small' ? '13px' : '14px',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.5px',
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
  borderRadius: '8px',
  fontSize: '14px',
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
  ...props
}: TableProps<T>) {
  // State
  const [internalSortBy, setInternalSortBy] = useState<string | undefined>(sortBy);
  const [internalSortDirection, setInternalSortDirection] = useState<SortDirection>(sortDirection || null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [internalFilters, setInternalFilters] = useState<TableFilter[]>(filters);
  const [internalGlobalFilter, setInternalGlobalFilter] = useState(globalFilter);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedRowForMenu, setSelectedRowForMenu] = useState<T | null>(null);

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
    const newSelection = checked ? [...paginatedData] : [];
    onSelectionChange?.(newSelection);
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

  const handleRowActionsClick = (event: React.MouseEvent<HTMLButtonElement>, row: T) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedRowForMenu(row);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedRowForMenu(null);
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
    return selectedRows.some(r => getRowId(r) === rowId);
  };

  const isExpanded = (row: T) => {
    const rowId = getRowId(row);
    return expandedRows.includes(rowId);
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
                <div className="w-2 h-2 bg-green-500 rounded-full" />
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
                <Checkbox
                  indeterminate={selectedRows.length > 0 && selectedRows.length < paginatedData.length}
                  checked={paginatedData.length > 0 && selectedRows.length === paginatedData.length}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  disableRipple
                />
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
                  >
                    {column.label}
                  </TableSortLabel>
                ) : (
                  column.label
                )}
              </StyledTableHeadCell>
            ))}
            
            {rowActions.length > 0 && (
              <StyledTableHeadCell tableVariant={variant} tableSize={size} style={{ width: 48 }} />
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
                    onClick={() => onRowClick?.(row, index)}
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
                          {column.render ? column.render(value, row, index) : String(value || '')}
                        </StyledTableCell>
                      );
                    })}
                    
                    {rowActions.length > 0 && (
                      <StyledTableCell tableVariant={variant} tableSize={size}>
                        <IconButton
                          size="small"
                          onClick={(e) => handleRowActionsClick(e, row)}
                          disableRipple
                        >
                          <MoreVertical className="w-4 h-4" />
                        </IconButton>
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
          }}
        />
      )}

      {/* Row Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
      >
        {rowActions.map((action, index) => {
          const isDisabled = selectedRowForMenu && typeof action.disabled === 'function'
            ? action.disabled(selectedRowForMenu)
            : Boolean(action.disabled);
          
          return (
            <MenuItem
              key={action.id}
              onClick={() => {
                if (selectedRowForMenu) {
                  action.onClick(selectedRowForMenu);
                }
                handleMenuClose();
              }}
              disabled={isDisabled}
              sx={{
                color: action.color === 'error' ? 'var(--md-sys-color-error)' : 'inherit',
                borderTop: action.divider && index > 0 ? '1px solid var(--md-sys-color-outline-variant)' : 'none',
                marginTop: action.divider && index > 0 ? 1 : 0,
                paddingTop: action.divider && index > 0 ? 1 : undefined,
              }}
            >
            {action.icon && (
              <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                {action.icon}
              </Box>
            )}
            {action.label}
            </MenuItem>
          );
        })}
      </Menu>
    </StyledTableContainer>
  );
}