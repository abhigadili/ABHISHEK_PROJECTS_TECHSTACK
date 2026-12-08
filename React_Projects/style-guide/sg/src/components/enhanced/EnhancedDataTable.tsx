import {
    ArrowDown,
    ArrowUp,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    Columns,
    Download,
    Edit,
    Eye,
    Filter,
    MoreVertical,
    RefreshCw,
    Search,
    Settings,
    Trash2,
    X
} from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";

// Enhanced dropdown component with proper styling
const EnhancedDropdown: React.FC<{
  trigger: React.ReactNode;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  align?: "left" | "right";
  className?: string;
}> = ({
  trigger,
  children,
  isOpen,
  onToggle,
  align = "left",
  className = "",
}) => {
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target as Node)
        ) {
          if (isOpen) onToggle();
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen, onToggle]);

    return (
      <div className={`relative ${className}`} ref={dropdownRef}>
        <div onClick={onToggle} className="cursor-pointer">
          {trigger}
        </div>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={onToggle} />
            <div
              className={`absolute top-full mt-2 z-50 min-w-[200px] bg-[--md-sys-color-surface-container] border border-[--md-sys-color-outline-variant] rounded-xl shadow-lg overflow-hidden ${align === "right" ? "right-0" : "left-0"
                }`}
            >
              {children}
            </div>
          </>
        )}
      </div>
    );
  };

// Enhanced button with proper dropdown arrow styling
const DropdownButton: React.FC<{
  children: React.ReactNode;
  isOpen?: boolean;
  variant?: "outlined" | "filled" | "text";
  size?: "small" | "medium" | "large";
  leftIcon?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}> = ({
  children,
  isOpen = false,
  variant = "outlined",
  size = "medium",
  leftIcon,
  disabled = false,
  className = "",
}) => {
    const baseClasses =
      "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary] focus:ring-opacity-50";

    const sizeClasses = {
      small: "px-3 py-1.5 text-sm rounded",
      medium: "px-4 py-2.5 text-sm rounded-xl",
      large: "px-6 py-3 text-base rounded-xl",
    };

    const variantClasses = {
      outlined: `border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface]
               hover:bg-[--md-sys-color-surface-container-high] hover:border-[--md-sys-color-outline]
               ${isOpen
          ? "bg-[--md-sys-color-surface-container-high] border-[--md-sys-color-outline]"
          : ""
        }`,
      filled: `bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary]
             hover:bg-[--md-sys-color-primary]/90 border border-transparent
             ${isOpen ? "bg-[--md-sys-color-primary]/90" : ""}`,
      text: `text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] border border-transparent
           ${isOpen ? "bg-[--md-sys-color-surface-container-high]" : ""}`,
    };

    const disabledClasses = disabled
      ? "opacity-40 cursor-not-allowed pointer-events-none"
      : "";

    return (
      <button
        className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${disabledClasses} ${className}`}
        disabled={disabled}
      >
        {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
        <span className="whitespace-nowrap">{children}</span>
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-200 flex-shrink-0 ${isOpen ? "rotate-180" : ""
            }`}
        />
      </button>
    );
  };

// Column management interface
interface Column<T extends Record<string, unknown> = Record<string, unknown>> {
  id: string;
  label: string;
  visible: boolean;
  sortable?: boolean;
  resizable?: boolean;
  width?: number;
  minWidth?: number;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
}

interface SortConfig {
  key: string | null;
  direction: "asc" | "desc" | null;
}

interface FilterConfig {
  key: string;
  value: string | string[];
  type?: string;
}

interface EnhancedDataTableProps<T extends Record<string, unknown> = Record<string, unknown>> {
  data: T[];
  columns: Column<T>[];
  onColumnsChange?: (columns: Column<T>[]) => void;
  searchable?: boolean;
  filterable?: boolean;
  sortable?: boolean;
  selectable?: boolean;
  pagination?: boolean;
  pageSize?: number;
  className?: string;
  onRowClick?: (row: T) => void;
  onRowSelect?: (selectedRows: T[]) => void;
  actions?: Array<{
    label: string;
    icon?: React.ReactNode;
    onClick: (selectedRows: T[]) => void;
    variant?: "outlined" | "filled" | "text";
  }>;
  title?: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
  disableColumnSorting?: boolean;
  disableColumnResizing?: boolean;
}

export type { EnhancedDataTableProps, Column as EnhancedDataTableColumn };

export const EnhancedDataTable = <T extends Record<string, unknown> = Record<string, unknown>>({
  data,
  columns: initialColumns,
  onColumnsChange,
  searchable = true,
  filterable = true,
  sortable = true,
  selectable = true,
  pagination = true,
  pageSize = 10,
  className = "",
  onRowClick,
  onRowSelect,
  actions = [],
  title,
  subtitle,
  headerActions,
  disableColumnSorting = false,
  disableColumnResizing = false,
}: EnhancedDataTableProps<T>) => {
  const [columns, setColumns] = useState<Column<T>[]>(initialColumns);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: null,
    direction: null,
  });
  const [selectedRows, setSelectedRows] = useState<T[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPageSize, setCurrentPageSize] = useState(pageSize);
  const filters: FilterConfig[] = [];

  // Dropdown states
  const [showColumnManager, setShowColumnManager] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showPageSize, setShowPageSize] = useState(false);
  const [rowActionMenus, setRowActionMenus] = useState<{
    [key: string]: boolean;
  }>({});

  // Column management
  const toggleColumnVisibility = (columnId: string) => {
    const updatedColumns = columns.map((col) =>
      col.id === columnId ? { ...col, visible: !col.visible } : col
    );
    setColumns(updatedColumns);
    onColumnsChange?.(updatedColumns);
  };

  const moveColumn = (
    columnId: string,
    direction: "up" | "down" | "first" | "last"
  ) => {
    const currentIndex = columns.findIndex((col) => col.id === columnId);
    if (currentIndex === -1) return;

    const newColumns = [...columns];
    const [removed] = newColumns.splice(currentIndex, 1);

    let newIndex;
    switch (direction) {
      case "up":
        newIndex = Math.max(0, currentIndex - 1);
        break;
      case "down":
        newIndex = Math.min(columns.length - 1, currentIndex + 1);
        break;
      case "first":
        newIndex = 0;
        break;
      case "last":
        newIndex = columns.length - 1;
        break;
      default:
        newIndex = currentIndex;
    }

    newColumns.splice(newIndex, 0, removed);
    setColumns(newColumns);
    onColumnsChange?.(newColumns);
  };

  const resetColumns = () => {
    const resetColumns = initialColumns.map((col) => ({
      ...col,
      visible: true,
    }));
    setColumns(resetColumns);
    onColumnsChange?.(resetColumns);
  };

  // Data processing
  const visibleColumns = columns.filter((col) => col.visible);

  const filteredAndSortedData = useMemo(() => {
    let processedData = [...data];

    // Apply search
    if (searchQuery) {
      processedData = processedData.filter((row) =>
        Object.values(row).some((value) =>
          String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Apply filters
    filters.forEach((filter) => {
      if (filter.value && filter.value !== "") {
        processedData = processedData.filter((row) => {
          const rowValue = row[filter.key];
          if (filter.type === "multiselect" && Array.isArray(filter.value)) {
            return filter.value.includes(String(rowValue));
          }
          return String(rowValue)
            .toLowerCase()
            .includes(String(filter.value).toLowerCase());
        });
      }
    });

    // Apply sorting
    if (sortConfig.key && sortConfig.direction) {
      processedData.sort((a, b) => {
        const aRaw = a[sortConfig.key!];
        const bRaw = b[sortConfig.key!];

        let cmp = 0;
        if (typeof aRaw === 'number' && typeof bRaw === 'number') {
          cmp = aRaw - bRaw;
        } else {
          const aStr = String(aRaw ?? '');
          const bStr = String(bRaw ?? '');
          if (aStr < bStr) cmp = -1;
          else if (aStr > bStr) cmp = 1;
        }
        if (cmp !== 0) return sortConfig.direction === "asc" ? cmp : -cmp;
        return 0;
      });
    }

    return processedData;
  }, [data, searchQuery, filters, sortConfig]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedData.length / currentPageSize);
  const paginatedData = pagination
    ? filteredAndSortedData.slice(
      (currentPage - 1) * currentPageSize,
      currentPage * currentPageSize
    )
    : filteredAndSortedData;

  // Handlers
  const handleSort = (columnId: string) => {
    if (!sortable || disableColumnSorting) return;

    setSortConfig((prev) => ({
      key: columnId,
      direction:
        prev.key === columnId && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const handleSelectAll = () => {
    if (selectedRows.length === paginatedData.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows([...paginatedData]);
    }
    onRowSelect?.(selectedRows);
  };

  const handleRowSelect = (row: T) => {
    const isSelected = selectedRows.some(
      (selectedRow) => selectedRow.id === row.id
    );
    let newSelection;

    if (isSelected) {
      newSelection = selectedRows.filter(
        (selectedRow) => selectedRow.id !== row.id
      );
    } else {
      newSelection = [...selectedRows, row];
    }

    setSelectedRows(newSelection);
    onRowSelect?.(newSelection);
  };

  const toggleRowActionMenu = (rowId: string) => {
    setRowActionMenus((prev) => ({
      ...prev,
      [rowId]: !prev[rowId],
    }));
  };

  const pageSizeOptions = [5, 10, 25, 50, 100];

  return (
    <div
      className={`bg-[--md-sys-color-surface] border border-[--md-sys-color-outline-variant] rounded-xl overflow-hidden ${className}`}
    >
      {/* Header */}
      {(title || subtitle || headerActions) && (
        <div className="p-6 border-b border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container-lowest]">
          <div className="flex items-start justify-between">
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
            {headerActions && (
              <div className="flex items-center gap-2">{headerActions}</div>
            )}
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="p-4 border-b border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container-low]">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          {searchable && (
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[--md-sys-color-surface-container] border border-[--md-sys-color-outline-variant] text-[--md-sys-color-on-surface] placeholder-[--md-sys-color-on-surface-variant] focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary] focus:border-[--md-sys-color-primary] transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                >
                  <X className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                </button>
              )}
            </div>
          )}

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* Column Manager */}
            <EnhancedDropdown
              trigger={
                <DropdownButton
                  leftIcon={<Columns className="w-4 h-4" />}
                  isOpen={showColumnManager}
                  variant="outlined"
                  size="small"
                >
                  Columns ({visibleColumns.length}/{columns.length})
                </DropdownButton>
              }
              isOpen={showColumnManager}
              onToggle={() => setShowColumnManager(!showColumnManager)}
              align="right"
            >
              <div className="p-3 border-b border-[--md-sys-color-outline-variant]">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-[--md-sys-color-on-surface]">
                    Column Options
                  </h3>
                  <button
                    onClick={resetColumns}
                    className="text-xs text-[--md-sys-color-primary] hover:text-[--md-sys-color-primary]/80 transition-colors"
                  >
                    Reset
                  </button>
                </div>
                <p className="text-xs text-[--md-sys-color-on-surface-variant]">
                  Search column options
                </p>
              </div>

              <div className="max-h-64 overflow-y-auto">
                {columns.map((column, index) => (
                  <div
                    key={column.id}
                    className="flex items-center gap-2 p-2 hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={column.visible}
                      onChange={() => toggleColumnVisibility(column.id)}
                      className="w-4 h-4 rounded border-[--md-sys-color-outline] text-[--md-sys-color-primary] focus:ring-[--md-sys-color-primary]"
                    />
                    <span className="flex-1 text-sm text-[--md-sys-color-on-surface]">
                      {column.label}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => moveColumn(column.id, "up")}
                        disabled={index === 0}
                        className="p-1 rounded hover:bg-[--md-sys-color-surface-container-highest] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        title="Move up"
                      >
                        <ChevronUp className="w-3 h-3 text-[--md-sys-color-on-surface-variant]" />
                      </button>
                      <button
                        onClick={() => moveColumn(column.id, "down")}
                        disabled={index === columns.length - 1}
                        className="p-1 rounded hover:bg-[--md-sys-color-surface-container-highest] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        title="Move down"
                      >
                        <ChevronDown className="w-3 h-3 text-[--md-sys-color-on-surface-variant]" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-2 text-xs text-[--md-sys-color-on-surface-variant] text-center border-t border-[--md-sys-color-outline-variant]">
                {visibleColumns.length} of {columns.length} columns shown
              </div>
            </EnhancedDropdown>

            {/* Filters */}
            {filterable && (
              <EnhancedDropdown
                trigger={
                  <DropdownButton
                    leftIcon={<Filter className="w-4 h-4" />}
                    isOpen={showFilters}
                    variant="outlined"
                    size="small"
                  >
                    Filters
                  </DropdownButton>
                }
                isOpen={showFilters}
                onToggle={() => setShowFilters(!showFilters)}
                align="right"
              >
                <div className="p-4 min-w-[300px]">
                  <h3 className="font-medium text-[--md-sys-color-on-surface] mb-3">
                    Filter Options
                  </h3>
                  <div className="flex flex-col space-y-4">
                    <div>
                      <label className="form-label">Search</label>
                      <input
                        type="text"
                        placeholder="Search members..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-3 py-2 border border-[--md-sys-color-outline-variant] rounded focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary] bg-[--md-sys-color-surface] text-[--md-sys-color-on-surface]"
                      />
                    </div>

                    <div>
                      <label className="form-label">Filter by Status</label>
                      <select
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-3 py-2 border border-[--md-sys-color-outline-variant] rounded focus:outline-none focus:ring-2 focus:ring-[--md-sys-color-primary] bg-[--md-sys-color-surface] text-[--md-sys-color-on-surface]"
                      >
                        <option value="">All Statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="pending">Pending</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-[--md-sys-color-outline-variant]">
                    <button className="px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-on-surface] transition-colors">
                      Clear
                    </button>
                    <button className="px-3 py-1.5 text-sm bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] rounded hover:bg-[--md-sys-color-primary]/90 transition-colors">
                      Apply
                    </button>
                  </div>
                </div>
              </EnhancedDropdown>
            )}

            {/* Bulk Actions */}
            {selectedRows.length > 0 && (
              <EnhancedDropdown
                trigger={
                  <DropdownButton
                    leftIcon={<Settings className="w-4 h-4" />}
                    isOpen={showBulkActions}
                    variant="filled"
                    size="small"
                  >
                    Actions ({selectedRows.length})
                  </DropdownButton>
                }
                isOpen={showBulkActions}
                onToggle={() => setShowBulkActions(!showBulkActions)}
                align="right"
              >
                <div className="py-1">
                  {actions.map((action, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        action.onClick(selectedRows);
                        setShowBulkActions(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors"
                    >
                      {action.icon}
                      {action.label}
                    </button>
                  ))}
                </div>
              </EnhancedDropdown>
            )}

            {/* Refresh & Export */}
            <button
              className="p-2.5 rounded-xl border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              className="p-2.5 rounded-xl border border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container] text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors"
              title="Export"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className={`w-full ${disableColumnResizing ? 'table-fixed' : ''}`} style={disableColumnResizing ? { tableLayout: 'fixed' } : {}}>
          <thead className="bg-[--md-sys-color-surface-container-low] border-b border-[--md-sys-color-outline-variant]">
            <tr>
              {selectable && (
                <th className="w-12 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={
                      selectedRows.length === paginatedData.length &&
                      paginatedData.length > 0
                    }
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded border-[--md-sys-color-outline] text-[--md-sys-color-primary] focus:ring-[--md-sys-color-primary]"
                  />
                </th>
              )}
              {visibleColumns.map((column) => (
                <th
                  key={column.id}
                  className={`px-4 py-3 text-left text-[0.813rem] font-medium text-[--md-sys-color-on-surface] transition-colors ${
                    column.sortable && !disableColumnSorting 
                      ? "cursor-pointer hover:bg-[--md-sys-color-surface-container-high]" 
                      : "cursor-default"
                  }`}
                  onClick={() => column.sortable && !disableColumnSorting && handleSort(column.id)}
                >
                  <div className="flex items-center gap-2">
                    <span>{column.label}</span>
                    {column.sortable && !disableColumnSorting && (
                      <div className="flex flex-col">
                        <ArrowUp
                          className={`w-3 h-3 ${sortConfig.key === column.id &&
                            sortConfig.direction === "asc"
                            ? "text-[--md-sys-color-primary]"
                            : "text-[--md-sys-color-outline]"
                            }`}
                        />
                        <ArrowDown
                          className={`w-3 h-3 ${sortConfig.key === column.id &&
                            sortConfig.direction === "desc"
                            ? "text-[--md-sys-color-primary]"
                            : "text-[--md-sys-color-outline]"
                            }`}
                        />
                      </div>
                    )}
                  </div>
                </th>
              ))}
              <th className="w-16 px-4 py-3 text-right text-[0.813rem] font-medium text-[--md-sys-color-on-surface]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[--md-sys-color-outline-variant]">
            {paginatedData.map((row, index) => (
              <tr
                key={String(row.id ?? index)}
                className="hover:bg-[--md-sys-color-surface-container-low] transition-colors cursor-pointer"
                onClick={() => onRowClick?.(row)}
              >
                {selectable && (
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedRows.some(
                        (selected) => selected.id === row.id
                      )}
                      onChange={(e) => {
                        e.stopPropagation();
                        handleRowSelect(row);
                      }}
                      className="w-4 h-4 rounded border-[--md-sys-color-outline] text-[--md-sys-color-primary] focus:ring-[--md-sys-color-primary]"
                    />
                  </td>
                )}
                {visibleColumns.map((column) => (
                  <td
                    key={column.id}
                    className="px-4 py-3 text-sm text-[--md-sys-color-on-surface]"
                  >
                    {column.render
                      ? column.render(row[column.id as keyof T], row)
                      : String(row[column.id] || "")}
                  </td>
                ))}
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle view action
                      }}
                      className="p-1.5 rounded hover:bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] transition-colors"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle edit action
                      }}
                      className="p-1.5 rounded hover:bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <EnhancedDropdown
                      trigger={
                        <button
                          onClick={(e) => e.stopPropagation()}
                          className="p-1.5 rounded hover:bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] transition-colors"
                          title="More actions"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      }
                      isOpen={rowActionMenus[String(row.id)] || false}
                      onToggle={() => toggleRowActionMenu(String(row.id))}
                    >
                      <div className="py-1">
                        <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[--md-sys-color-on-surface] hover:bg-[--md-sys-color-surface-container-high] transition-colors">
                          <Edit className="w-4 h-4" />
                          Edit
                        </button>
                        <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[--md-sys-color-error] hover:bg-[--md-sys-color-error-container]/10 transition-colors">
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    </EnhancedDropdown>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-[--md-sys-color-outline-variant] bg-[--md-sys-color-surface-container-lowest] flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-sm text-[--md-sys-color-on-surface-variant]">
            {selectedRows.length > 0
              ? `${selectedRows.length} selected`
              : `${filteredAndSortedData.length} total items`}
          </span>

          {pagination && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-[--md-sys-color-on-surface-variant]">
                Rows per page:
              </span>
              <EnhancedDropdown
                trigger={
                  <DropdownButton
                    isOpen={showPageSize}
                    variant="outlined"
                    size="small"
                  >
                    {currentPageSize}
                  </DropdownButton>
                }
                isOpen={showPageSize}
                onToggle={() => setShowPageSize(!showPageSize)}
              >
                <div className="py-1">
                  {pageSizeOptions.map((size) => (
                    <button
                      key={size}
                      onClick={() => {
                        setCurrentPageSize(size);
                        setCurrentPage(1);
                        setShowPageSize(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-[--md-sys-color-surface-container-high] transition-colors ${currentPageSize === size
                        ? "bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container]"
                        : "text-[--md-sys-color-on-surface]"
                        }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </EnhancedDropdown>
            </div>
          )}
        </div>

        {pagination && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-[--md-sys-color-on-surface-variant]">
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 rounded hover:bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-2 rounded hover:bg-[--md-sys-color-surface-container-high] text-[--md-sys-color-on-surface-variant] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancedDataTable;
