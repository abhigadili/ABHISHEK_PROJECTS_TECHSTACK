import {
  Box,
  Checkbox,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  type SelectChangeEvent,
  styled,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Toolbar,
  Typography,
  Button,
  Menu,
  ListItemText,
  Checkbox as MuiCheckbox,
  FormGroup,
  FormControlLabel,
  Switch,
  Autocomplete,
  Divider,
  Badge,
  Tooltip,
  Stack,
  Card,
  CardContent,
  Avatar,
  Collapse,
  Alert,
  LinearProgress
} from '@mui/material';
import {
  Search,
  X,
  ChevronDown,
  ChevronRight,
  Filter,
  FilterX,
  Settings,
  Download,
  MoreVertical,
  Calendar,
  SlidersHorizontal,
  Eye,
  EyeOff,
  RefreshCw as Refresh,
  BookmarkPlus,
  Bookmark,
  ArrowUpDown
} from 'lucide-react';
import React, { useState, useEffect, useMemo, useCallback } from 'react';

// Define our own expanded state type
type ExpandedState = Record<string, boolean>;

// Types
export type Order = 'asc' | 'desc';

export interface Column<T> {
  id: string;
  label: string;
  numeric?: boolean;
  disablePadding?: boolean;
  sortable?: boolean;
  filterable?: boolean;
  filterType?: 'text' | 'select' | 'multiselect' | 'date' | 'daterange' | 'number' | 'boolean';
  filterOptions?: { value: any; label: string }[];
  render?: (value: any, row: T) => React.ReactNode;
  width?: string | number;
  minWidth?: string | number;
  maxWidth?: string | number;
  align?: 'left' | 'center' | 'right';
  sticky?: boolean;
  hidden?: boolean;
}

export interface FilterPreset {
  id: string;
  name: string;
  filters: Record<string, any>;
  icon?: React.ReactNode;
}

export interface QuickFilter {
  id: string;
  label: string;
  filter: (row: any) => boolean;
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info';
  count?: number;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  title?: string;
  subtitle?: string;
  selectable?: boolean;
  onRowSelect?: (selectedRows: T[]) => void;
  onRowClick?: (row: T) => void;
  actions?: React.ReactNode;
  rowActions?: (row: T) => React.ReactNode;
  getRowId?: (row: T) => string;
  defaultSortBy?: string;
  defaultSortOrder?: Order;
  searchPlaceholder?: string;
  emptyStateMessage?: string;
  loading?: boolean;
  expandable?: boolean;
  expandedRows?: ExpandedState;
  onExpandedChange?: (expanded: ExpandedState) => void;
  expandedContent?: (row: T) => React.ReactNode;
  editable?: boolean;
  onCellEdit?: (rowId: string, columnId: string, value: any) => void;
  realtime?: boolean;
  refreshInterval?: number;
  statusIndicator?: boolean;
  globalFilter?: string;
  onGlobalFilterChange?: (value: string) => void;
  columnFilters?: Record<string, any>;
  onColumnFiltersChange?: (filters: Record<string, any>) => void;
  // Enhanced features
  filterPresets?: FilterPreset[];
  quickFilters?: QuickFilter[];
  onFilterPresetSave?: (preset: Omit<FilterPreset, 'id'>) => void;
  onFilterPresetDelete?: (presetId: string) => void;
  enableColumnVisibility?: boolean;
  enableDensityToggle?: boolean;
  enableFullscreen?: boolean;
  bulkActions?: Array<{
    id: string;
    label: string;
    icon?: React.ReactNode;
    action: (selectedRows: T[]) => void;
    color?: 'primary' | 'secondary' | 'error' | 'warning';
  }>;
  exportOptions?: Array<{
    id: string;
    label: string;
    format: 'csv' | 'excel' | 'pdf';
    action: (data: T[]) => void;
  }>;
  groupBy?: string;
  onGroupByChange?: (groupBy: string | null) => void;
  density?: 'compact' | 'standard' | 'comfortable';
  onDensityChange?: (density: 'compact' | 'standard' | 'comfortable') => void;
}

// Clean, SaaS-friendly styled components
const StyledTableContainer = styled(TableContainer)(({ theme }) => ({
  border: '1px solid var(--md-sys-color-outline-variant)',
  backgroundColor: 'var(--md-sys-color-surface)',
  overflowX: 'auto',
  '& .MuiTableCell-root': {
    borderBottom: '1px solid var(--md-sys-color-outline-variant)',
    padding: theme.spacing(1.5, 2),
    fontSize: '0.875rem',
  },
  '& .MuiTableCell-stickyActions': {
    position: 'sticky',
    right: 0,
    backgroundColor: 'var(--md-sys-color-surface)',
    borderLeft: '2px solid var(--md-sys-color-outline)',
    zIndex: 1,
    boxShadow: '-8px 0 16px -4px rgba(0, 0, 0, 0.25) !important',
    minWidth: '120px',
    '&:hover': {
      backgroundColor: 'var(--md-sys-color-surface-container)',
      boxShadow: '-12px 0 24px -6px rgba(0, 0, 0, 0.35) !important',
    },
    '&::before': {
      content: '""',
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: '1px',
      boxShadow: '-6px 0 12px -2px rgba(0, 0, 0, 0.2)',
      pointerEvents: 'none',
    },
  },
  '& .MuiTableHead .MuiTableCell-stickyActions': {
    backgroundColor: 'var(--md-sys-color-surface-variant)',
    boxShadow: '-8px 0 16px -4px rgba(0, 0, 0, 0.25) !important',
    fontWeight: 600,
    '&::before': {
      content: '""',
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: '1px',
      boxShadow: '-6px 0 12px -2px rgba(0, 0, 0, 0.2)',
      pointerEvents: 'none',
    },
  }
}));

const StyledToolbar = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2),
  backgroundColor: 'var(--md-sys-color-surface)',
  borderBottom: '1px solid var(--md-sys-color-outline-variant)',
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  borderBottom: '1px solid var(--md-sys-color-outline-variant)',
  padding: theme.spacing(1.5, 2),
  fontSize: '0.875rem',
  color: 'var(--md-sys-color-on-surface)',
  '&:first-of-type': {
    paddingLeft: theme.spacing(2),
  },
  '&:last-of-type': {
    paddingRight: theme.spacing(2),
  },
}));

const StyledTableHeadCell = styled(TableCell)(({ theme }) => ({
  borderBottom: '2px solid var(--md-sys-color-outline)',
  fontWeight: 600,
  fontSize: '0.813rem',
  color: 'var(--md-sys-color-on-surface-variant)',
  padding: theme.spacing(1.5, 2),
  textTransform: 'uppercase',
  letterSpacing: '0.1px',
  '&:first-of-type': {
    paddingLeft: theme.spacing(2),
  },
  '&:last-of-type': {
    paddingRight: theme.spacing(2),
  },
  '& .MuiTableSortLabel-root': {
    color: 'var(--md-sys-color-on-surface-variant)',
    fontSize: '0.813rem',
    '&:hover': {
      color: 'var(--md-sys-color-primary)',
    },
    '&.Mui-active': {
      color: 'var(--md-sys-color-primary)',
    },
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:hover': {
    backgroundColor: 'var(--md-sys-color-surface-container)',
  },
  '&.Mui-selected': {
    backgroundColor: 'var(--md-sys-color-primary-container)',
    '&:hover': {
      backgroundColor: 'var(--md-sys-color-primary-container)',
    },
  },
}));

const FilterChip = styled(Chip)(({ theme }) => ({
  margin: theme.spacing(0.25, 0.5),
  height: 24,
  fontSize: '0.75rem',
  '& .MuiChip-label': {
    padding: theme.spacing(0, 1),
  },
  '& .MuiChip-deleteIcon': {
    fontSize: '1rem',
    color: 'var(--md-sys-color-on-surface-variant)',
  },
}));

const FixedActionBar = styled(Box)(({ theme }) => ({
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  backgroundColor: 'var(--md-sys-color-surface)',
  borderTop: '1px solid var(--md-sys-color-outline-variant)',
  padding: theme.spacing(1.5, 3),
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  zIndex: 1000,
  boxShadow: '0 -2px 8px rgba(0,0,0,0.1)',
}));

export function DataTable<T extends { [key: string]: any }>(props: DataTableProps<T>) {
  const {
    columns,
    data,
    title,
    subtitle,
    selectable = false,
    onRowSelect,
    onRowClick,
    actions,
    rowActions,
    getRowId = (row: T) => row.id || '',
    defaultSortBy,
    defaultSortOrder = 'asc',
    searchPlaceholder = 'Search...',
    emptyStateMessage = 'No data found',
    loading = false,
    expandable = false,
    expandedRows,
    onExpandedChange,
    expandedContent,
    editable = false,
    onCellEdit,
    realtime = false,
    refreshInterval,
    statusIndicator = false,
    globalFilter,
    onGlobalFilterChange,
    columnFilters,
    onColumnFiltersChange,
    filterPresets = [],
    quickFilters = [],
    onFilterPresetSave,
    onFilterPresetDelete,
    enableColumnVisibility = true,
    enableDensityToggle = true,
    enableFullscreen = true,
    bulkActions = [],
    exportOptions = [],
    groupBy,
    onGroupByChange,
    density = 'standard',
    onDensityChange,
  } = props;

  // State
  const [order, setOrder] = useState<Order>(defaultSortOrder);
  const [orderBy, setOrderBy] = useState<string | undefined>(defaultSortBy);
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [searchQuery, setSearchQuery] = useState(globalFilter || '');
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>(columnFilters || {});
  const [localExpandedRows, setLocalExpandedRows] = useState<ExpandedState>(expandedRows || {});
  const [filterMenuAnchor, setFilterMenuAnchor] = useState<null | HTMLElement>(null);
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>(
    columns.reduce((acc, col) => ({ ...acc, [col.id]: !col.hidden }), {})
  );
  const [activeQuickFilters, setActiveQuickFilters] = useState<string[]>([]);
  const [settingsAnchor, setSettingsAnchor] = useState<null | HTMLElement>(null);
  const [bulkMenuAnchor, setBulkMenuAnchor] = useState<null | HTMLElement>(null);
  const [exportMenuAnchor, setExportMenuAnchor] = useState<null | HTMLElement>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [savedFilters, setSavedFilters] = useState<FilterPreset[]>(filterPresets);

  // Effects
  useEffect(() => {
    if (realtime && refreshInterval) {
      const interval = setInterval(() => {
        console.log('Refreshing data...');
      }, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [realtime, refreshInterval]);

  useEffect(() => {
    onGlobalFilterChange?.(searchQuery);
  }, [searchQuery, onGlobalFilterChange]);

  useEffect(() => {
    onColumnFiltersChange?.(activeFilters);
  }, [activeFilters, onColumnFiltersChange]);

  // Data processing
  const filteredAndSortedData = useMemo(() => {
    let result = [...data];

    // Apply search filter
    if (searchQuery) {
      result = result.filter((row) =>
        Object.values(row).some((value) =>
          String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Apply column filters
    result = result.filter((row) => {
      return Object.entries(activeFilters).every(([key, value]) => {
        if (!value || value === 'all' || (Array.isArray(value) && value.length === 0)) return true;

        const column = columns.find(col => col.id === key);
        const rowValue = row[key];

        if (column?.filterType === 'multiselect') {
          return Array.isArray(value) ? value.includes(rowValue) : value === rowValue;
        } else if (column?.filterType === 'daterange') {
          const [start, end] = value;
          const date = new Date(rowValue);
          return date >= start && date <= end;
        } else if (column?.filterType === 'number') {
          const [min, max] = value;
          return rowValue >= min && rowValue <= max;
        } else {
          return String(rowValue).toLowerCase().includes(String(value).toLowerCase());
        }
      });
    });

    // Apply quick filters
    activeQuickFilters.forEach((filterId) => {
      const quickFilter = quickFilters.find(qf => qf.id === filterId);
      if (quickFilter) {
        result = result.filter(quickFilter.filter);
      }
    });

    // Sort data
    if (orderBy) {
      result.sort((a, b) => {
        const aValue = a[orderBy];
        const bValue = b[orderBy];

        if (aValue < bValue) return order === 'asc' ? -1 : 1;
        if (aValue > bValue) return order === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, searchQuery, activeFilters, activeQuickFilters, orderBy, order, columns, quickFilters]);

  // Handlers
  const handleRequestSort = useCallback((property: string) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  }, [order, orderBy]);

  const handleSelectAllClick = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = filteredAndSortedData.map((row) => getRowId(row));
      setSelected(newSelected);
      onRowSelect?.(filteredAndSortedData);
    } else {
      setSelected([]);
      onRowSelect?.([]);
    }
  }, [filteredAndSortedData, getRowId, onRowSelect]);

  const handleRowClick = useCallback((event: React.MouseEvent<unknown>, row: T) => {
    if (onRowClick) {
      onRowClick(row);
      return;
    }

    if (!selectable) return;

    const id = getRowId(row);
    const selectedIndex = selected.indexOf(id);
    let newSelected: string[] = [];

    if (selectedIndex === -1) {
      newSelected = [...selected, id];
    } else {
      newSelected = selected.filter((item) => item !== id);
    }

    setSelected(newSelected);
    onRowSelect?.(data.filter((row) => newSelected.includes(getRowId(row))));
  }, [selected, selectable, onRowClick, getRowId, onRowSelect, data]);

  const handleSearch = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    setPage(0);
  }, []);

  const handleFilterChange = useCallback((filterId: string, value: any) => {
    setActiveFilters((prev) => ({
      ...prev,
      [filterId]: value,
    }));
    setPage(0);
  }, []);

  const clearFilter = useCallback((filterId: string) => {
    setActiveFilters((prev) => {
      const newFilters = { ...prev };
      delete newFilters[filterId];
      return newFilters;
    });
  }, []);

  const clearAllFilters = useCallback(() => {
    setActiveFilters({});
    setSearchQuery('');
    setActiveQuickFilters([]);
  }, []);

  const handleQuickFilter = useCallback((filterId: string) => {
    setActiveQuickFilters((prev) => {
      if (prev.includes(filterId)) {
        return prev.filter((id) => id !== filterId);
      } else {
        return [...prev, filterId];
      }
    });
  }, []);

  const handleColumnVisibilityChange = useCallback((columnId: string, visible: boolean) => {
    setColumnVisibility((prev) => ({
      ...prev,
      [columnId]: visible,
    }));
  }, []);

  const handleSaveFilterPreset = useCallback(() => {
    const presetName = prompt('Enter preset name:');
    if (presetName && onFilterPresetSave) {
      onFilterPresetSave({
        name: presetName,
        filters: { ...activeFilters, search: searchQuery },
      });
    }
  }, [activeFilters, searchQuery, onFilterPresetSave]);

  const handleLoadFilterPreset = useCallback((preset: FilterPreset) => {
    setActiveFilters(preset.filters);
    setSearchQuery(preset.filters.search || '');
    setFilterMenuAnchor(null);
  }, []);

  const paginatedData = useMemo(() => {
    return filteredAndSortedData.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage
    );
  }, [filteredAndSortedData, page, rowsPerPage]);

  const visibleColumns = useMemo(() => {
    return columns.filter(col => columnVisibility[col.id]);
  }, [columns, columnVisibility]);

  const isSelected = useCallback((id: string) => selected.indexOf(id) !== -1, [selected]);

  const hasActiveFilters = searchQuery || Object.keys(activeFilters).length > 0 || activeQuickFilters.length > 0;

  const getDensityProps = useCallback(() => {
    switch (density) {
      case 'compact':
        return { size: 'small' as const, padding: 'checkbox' as const };
      case 'comfortable':
        return { size: 'medium' as const, padding: 'normal' as const };
      default:
        return { size: 'medium' as const, padding: 'normal' as const };
    }
  }, [density]);

  return (
    <Box sx={{ mb: selected.length > 0 ? 8 : 0 }}>
      <Paper sx={{ width: '100%', overflow: 'hidden', backgroundColor: 'var(--md-sys-color-surface)' }}>
        {/* Simple, Clean Toolbar */}
        <StyledToolbar>
          {/* Title Row */}
          {(title || subtitle) && (
            <Box sx={{ mb: 2 }}>
              {title && (
                <Typography variant="h6" sx={{ fontWeight: 600, color: 'var(--md-sys-color-on-surface)', mb: 0.5 }}>
                  {title}
                </Typography>
              )}
              {subtitle && (
                <Typography variant="body2" sx={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
          )}

          {/* Search and Basic Controls */}
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
            <TextField
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={handleSearch}
              variant="outlined"
              size="small"
              sx={{
                flexGrow: 1,
                minWidth: 200,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'var(--md-sys-color-surface-container)',
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={18} />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchQuery('')} disableRipple>
                      <X size={16} />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />

            <Button
              startIcon={<Filter />}
              onClick={() => setShowFilters(!showFilters)}
              variant={showFilters ? "contained" : "outlined"}
              size="small"
            >
              Filters
              {Object.keys(activeFilters).length > 0 && (
                <Badge
                  badgeContent={Object.keys(activeFilters).length}
                  color="primary"
                  sx={{ ml: 1 }}
                />
              )}
            </Button>

            {hasActiveFilters && (
              <Button
                startIcon={<FilterX />}
                onClick={clearAllFilters}
                variant="outlined"
                color="error"
                size="small"
              >
                Clear
              </Button>
            )}

            <IconButton
              onClick={(e) => setSettingsAnchor(e.currentTarget)}
              size="small"
              disableRipple
            >
              <Settings />
            </IconButton>
          </Box>

          {/* Quick Filters */}
          {quickFilters.length > 0 && (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              {quickFilters.map((filter) => (
                <Button
                  key={filter.id}
                  variant={activeQuickFilters.includes(filter.id) ? "contained" : "outlined"}
                  onClick={() => handleQuickFilter(filter.id)}
                  size="small"
                  sx={{ fontSize: '0.75rem', py: 0.5, px: 1.5 }}
                >
                  {filter.label}
                  {filter.count !== undefined && ` (${filter.count})`}
                </Button>
              ))}
            </Box>
          )}

          {/* Advanced Filters Panel */}
          <Collapse in={showFilters}>
            <Box sx={{ p: 2, border: '1px solid var(--md-sys-color-outline-variant)', borderRadius: 2, mt: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
                Column Filters
              </Typography>

              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
                {columns.filter(col => col.filterable).map((column) => (
                  <FormControl key={column.id} size="small" fullWidth>
                    <InputLabel>{column.label}</InputLabel>
                    {column.filterType === 'select' ? (
                      <Select
                        value={activeFilters[column.id] || 'all'}
                        label={column.label}
                        onChange={(e) => handleFilterChange(column.id, e.target.value)}
                      >
                        <MenuItem value="all">All</MenuItem>
                        {column.filterOptions?.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    ) : (
                      <TextField
                        label={column.label}
                        value={activeFilters[column.id] || ''}
                        onChange={(e) => handleFilterChange(column.id, e.target.value)}
                        size="small"
                        type={column.filterType === 'number' ? 'number' : 'text'}
                      />
                    )}
                  </FormControl>
                ))}
              </Box>
            </Box>
          </Collapse>

          {/* Active Filters Chips */}
          {hasActiveFilters && (
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 2 }}>
              {searchQuery && (
                <FilterChip
                  label={`Search: "${searchQuery}"`}
                  onDelete={() => setSearchQuery('')}
                  size="small"
                  variant="outlined"
                />
              )}
              {Object.entries(activeFilters).map(([key, value]) => {
                const column = columns.find((c) => c.id === key);
                if (!column || !value || value === 'all') return null;

                let displayValue = value;
                if (column.filterOptions) {
                  const option = column.filterOptions.find(opt => opt.value === value);
                  displayValue = option?.label || value;
                }

                return (
                  <FilterChip
                    key={key}
                    label={`${column.label}: ${displayValue}`}
                    onDelete={() => clearFilter(key)}
                    size="small"
                    variant="outlined"
                  />
                );
              })}
              {activeQuickFilters.map((filterId) => {
                const filter = quickFilters.find(qf => qf.id === filterId);
                return filter ? (
                  <FilterChip
                    key={filterId}
                    label={filter.label}
                    onDelete={() => handleQuickFilter(filterId)}
                    size="small"
                    variant="filled"
                    color="primary"
                  />
                ) : null;
              })}
            </Box>
          )}
        </StyledToolbar>

        {/* Clean, Simple Table */}
        <StyledTableContainer>
          <Table
            aria-label={title || 'Data table'}
            {...getDensityProps()}
          >
            <TableHead>
              <TableRow>
                {expandable && <StyledTableHeadCell width="40px" />}
                {selectable && (
                  <StyledTableHeadCell width="40px">
                    <Checkbox
                      indeterminate={selected.length > 0 && selected.length < filteredAndSortedData.length}
                      checked={filteredAndSortedData.length > 0 && selected.length === filteredAndSortedData.length}
                      onChange={handleSelectAllClick}
                      size="small"
                    />
                  </StyledTableHeadCell>
                )}
                {visibleColumns.map((column) => (
                  <StyledTableHeadCell
                    key={column.id}
                    align={column.align || (column.numeric ? 'right' : 'left')}
                    sortDirection={orderBy === column.id ? order : false}
                    style={{
                      width: column.width,
                      minWidth: column.minWidth,
                      maxWidth: column.maxWidth,
                    }}
                  >
                    {column.sortable !== false ? (
                      <TableSortLabel
                        active={orderBy === column.id}
                        direction={orderBy === column.id ? order : 'asc'}
                        onClick={() => handleRequestSort(column.id)}
                      >
                        {column.label}
                      </TableSortLabel>
                    ) : (
                      column.label
                    )}
                  </StyledTableHeadCell>
                ))}
                {rowActions && (
                  <StyledTableHeadCell
                    width="120px"
                    align="right"
                    className="MuiTableCell-stickyActions"
                    sx={{
                      position: 'sticky',
                      right: 0,
                      backgroundColor: 'var(--md-sys-color-surface-variant)',
                      borderLeft: '2px solid var(--md-sys-color-outline)',
                      zIndex: 1,
                      boxShadow: '-8px 0 16px -4px rgba(0, 0, 0, 0.25)',
                      minWidth: '120px',
                      fontWeight: 600,
                    }}
                  >
                    Actions
                  </StyledTableHeadCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <StyledTableCell
                    colSpan={visibleColumns.length + (selectable ? 1 : 0) + (expandable ? 1 : 0) + (rowActions ? 1 : 0)}
                    align="center"
                    sx={{ py: 4 }}
                  >
                    <LinearProgress sx={{ width: 200, mb: 2 }} />
                    <Typography variant="body2" color="text.secondary">
                      Loading...
                    </Typography>
                  </StyledTableCell>
                </TableRow>
              ) : paginatedData.length > 0 ? (
                paginatedData.map((row, index) => {
                  const id = getRowId(row);
                  const isItemSelected = isSelected(id);
                  const isExpanded = expandable && localExpandedRows[id];

                  return (
                    <React.Fragment key={id}>
                      <StyledTableRow
                        hover
                        onClick={(event) => handleRowClick(event, row)}
                        selected={isItemSelected}
                        sx={{ cursor: onRowClick || selectable ? 'pointer' : 'default' }}
                      >
                        {expandable && (
                          <StyledTableCell>
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                const newExpanded = {
                                  ...localExpandedRows,
                                  [id]: !localExpandedRows[id],
                                };
                                setLocalExpandedRows(newExpanded);
                                onExpandedChange?.(newExpanded);
                              }}
                              disableRipple
                            >
                              {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                            </IconButton>
                          </StyledTableCell>
                        )}
                        {selectable && (
                          <StyledTableCell>
                            <Checkbox
                              checked={isItemSelected}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => {
                                const newSelected = e.target.checked
                                  ? [...selected, id]
                                  : selected.filter((item) => item !== id);
                                setSelected(newSelected);
                                onRowSelect?.(data.filter((row) => newSelected.includes(getRowId(row))));
                              }}
                              size="small"
                              disableRipple
                            />
                          </StyledTableCell>
                        )}
                        {visibleColumns.map((column) => (
                          <StyledTableCell
                            key={column.id}
                            align={column.align || (column.numeric ? 'right' : 'left')}
                          >
                            {column.render
                              ? column.render(row[column.id], row)
                              : row[column.id]}
                          </StyledTableCell>
                        ))}
                        {rowActions && (
                          <StyledTableCell
                            align="right"
                            className="MuiTableCell-stickyActions"
                            sx={{
                              position: 'sticky',
                              right: 0,
                              backgroundColor: 'var(--md-sys-color-surface)',
                              borderLeft: '2px solid var(--md-sys-color-outline)',
                              zIndex: 1,
                              boxShadow: '-8px 0 16px -4px rgba(0, 0, 0, 0.25)',
                              minWidth: '120px',
                              '&:hover': {
                                backgroundColor: 'var(--md-sys-color-surface-container)',
                                boxShadow: '-12px 0 24px -6px rgba(0, 0, 0, 0.35)',
                              }
                            }}
                          >
                            {rowActions(row)}
                          </StyledTableCell>
                        )}
                      </StyledTableRow>
                      {expandable && isExpanded && expandedContent && (
                        <TableRow>
                          <StyledTableCell
                            colSpan={visibleColumns.length + (selectable ? 1 : 0) + (expandable ? 1 : 0) + (rowActions ? 1 : 0)}
                            sx={{ p: 0, backgroundColor: 'var(--md-sys-color-surface-container)' }}
                          >
                            <Box sx={{ p: 2 }}>
                              {expandedContent(row)}
                            </Box>
                          </StyledTableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <TableRow>
                  <StyledTableCell
                    colSpan={visibleColumns.length + (selectable ? 1 : 0) + (expandable ? 1 : 0) + (rowActions ? 1 : 0)}
                    align="center"
                    sx={{ py: 6 }}
                  >
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                      <Search size={24} color="var(--md-sys-color-outline-variant)" />
                      <Typography variant="body1" sx={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                        {emptyStateMessage}
                      </Typography>
                      {hasActiveFilters && (
                        <Button
                          variant="outlined"
                          onClick={clearAllFilters}
                          startIcon={<FilterX />}
                          size="small"
                        >
                          Clear filters
                        </Button>
                      )}
                    </Box>
                  </StyledTableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </StyledTableContainer>

        {/* Simple Pagination */}
        <Box sx={{
          p: 2,
          borderTop: '1px solid var(--md-sys-color-outline-variant)',
          backgroundColor: 'var(--md-sys-color-surface)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <Typography variant="body2" sx={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            {filteredAndSortedData.length === 0
              ? 'No entries'
              : `${page * rowsPerPage + 1}-${Math.min((page + 1) * rowsPerPage, filteredAndSortedData.length)} of ${filteredAndSortedData.length}`}
          </Typography>

          <TablePagination
            rowsPerPageOptions={[10, 25, 50, 100]}
            component="div"
            count={filteredAndSortedData.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(event, newPage) => setPage(newPage)}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(0);
            }}
            sx={{
              '& .MuiTablePagination-toolbar': {
                paddingLeft: 0,
                minHeight: 'auto',
              },
            }}
          />
        </Box>

        {/* Settings Menu */}
        <Menu
          anchorEl={settingsAnchor}
          open={Boolean(settingsAnchor)}
          onClose={() => setSettingsAnchor(null)}
          PaperProps={{
            sx: {
              borderRadius: 2,
              mt: 1,
              minWidth: 200,
            }
          }}
        >
          {enableDensityToggle && (
            <>
              <Box sx={{ p: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                  Display Density
                </Typography>
                <FormGroup>
                  {['compact', 'standard', 'comfortable'].map((densityOption) => (
                    <FormControlLabel
                      key={densityOption}
                      control={
                        <Checkbox
                          checked={density === densityOption}
                          onChange={() => onDensityChange?.(densityOption as any)}
                          size="small"
                          disableRipple
                        />
                      }
                      label={densityOption.charAt(0).toUpperCase() + densityOption.slice(1)}
                    />
                  ))}
                </FormGroup>
              </Box>
              <Divider />
            </>
          )}

          {enableColumnVisibility && (
            <Box sx={{ p: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                Columns
              </Typography>
              <FormGroup>
                {columns.map((column) => (
                  <FormControlLabel
                    key={column.id}
                    control={
                      <Checkbox
                        checked={columnVisibility[column.id]}
                        onChange={(e) => handleColumnVisibilityChange(column.id, e.target.checked)}
                        size="small"
                        disableRipple
                      />
                    }
                    label={column.label}
                  />
                ))}
              </FormGroup>
            </Box>
          )}

          {exportOptions.length > 0 && (
            <>
              <Divider />
              <Box sx={{ p: 1 }}>
                {exportOptions.map((option) => (
                  <MenuItem
                    key={option.id}
                    onClick={() => {
                      option.action(filteredAndSortedData);
                      setSettingsAnchor(null);
                    }}
                  >
                    <Download size={16} style={{ marginRight: 8 }} />
                    {option.label}
                  </MenuItem>
                ))}
              </Box>
            </>
          )}
        </Menu>
      </Paper>

      {/* Fixed Action Bar for Bulk Actions */}
      {selected.length > 0 && bulkActions.length > 0 && (
        <FixedActionBar>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {selected.length} selected
            </Typography>
            <Button
              variant="outlined"
              size="small"
              onClick={() => setSelected([])}
            >
              Clear
            </Button>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            {bulkActions.map((action) => (
              <Button
                key={action.id}
                variant={action.color === 'error' ? 'outlined' : 'contained'}
                color={action.color || 'primary'}
                size="small"
                onClick={() => {
                  action.action(data.filter(row => selected.includes(getRowId(row))));
                  setSelected([]);
                }}
                startIcon={action.icon}
              >
                {action.label}
              </Button>
            ))}
          </Box>
        </FixedActionBar>
      )}
    </Box>
  );
}

export default DataTable;