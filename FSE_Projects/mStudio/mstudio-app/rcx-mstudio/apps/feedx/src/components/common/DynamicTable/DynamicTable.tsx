import React, { useState, useEffect, useRef } from 'react';
import * as lucide from 'lucide-react';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import {
  ChevronUp,
  ChevronDown,
  Copy,
  Clock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import _ from 'lodash';
import { useDynamicPipe } from '@/services/dynamic-pipe/useDynamicPipe';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import { MdArrowDropDown } from 'react-icons/md';
import { Button, Checkbox } from '@lm-org/rds';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import EllipsisText from '@/components/EllipsisText/EllipsisText';
import { Tooltip } from '@mui/material';

// Add this custom CSS to match the original styles
const customStyles = `
  /* Custom column styles */
  .column-integration-name-run-id,
  .column-files,
  .column-timeframe,
  .column-records {
    height: 20px !important;
    text-align: center;
    border-right: 1px solid #eaecf0;
    color: #475467;
    background: #FCFCFD;
  }
  
  .column-records {
    border-right: none;
  }
  
  .column-run-id {
    border-right: 1px solid #eaecf0;
    width: 70px;
  }
  
  .column-duration {
    border-right: 1px solid #eaecf0;
  }
  
  /* Status and action width styles */
  .status-width {
    width: auto;
  }
  
  .action-width {
    width: 98px;
  }
  
  .failed-width {
    width: 60px;
  }
  
  .run-id-width {
    width: 70px;
  }
  
  .small-header {
    height: 30px !important;
  }
  
  /* Checkbox styles */
  .custom-checkbox {
    appearance: none;
    width: 18px;
    height: 18px;
    border: 2px solid #888;
    border-radius: 4px;
    position: relative;
    margin-top: 3px;
    cursor: pointer;
  }
  
  .custom-checkbox:checked {
    border: 1px solid #0f61b3;
    background-color: #d3e7fb;
  }
  
  .custom-checkbox:indeterminate {
    border: 1px solid #0f61b3;
    background-color: #d3e7fb;
  }
  
  /* Disabled action states */
  .disabled-action {
    opacity: 0.3;
    cursor: not-allowed;
  }
  
  /* One row icon style */
  .one-row-icon {
    white-space: nowrap;
    display: flex;
    justify-content: space-between;
  }
  tbody tr.hosting-row {
    border-left: 4px solid #2563eb !important;
  }
`;

interface DynamicTableProps {
  data?: any[];
  parentData?: any;
  config?: any;
  handlers?: any;
  showPagination?: boolean;
  requiredData?: any;
  isView?: boolean;
}

const DynamicTable: React.FC<DynamicTableProps> = ({
  data = [],
  parentData,
  config = {},
  handlers = {},
  showPagination = true,
  requiredData = {},
  isView = false,
}) => {
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: 'asc' | 'desc' | null;
  }>({
    key: '',
    direction: null,
  });
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const [primaryColumns, setPrimaryColumns] = useState<string[]>([]);
  const [uiConfig, setUiConfig] = useState<any[]>([]);
  const [rowActions, setRowActions] = useState<any[]>([]);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [multiSelect, setMultiSelect] = useState(false);
  const hasSetDefaultSort = useRef(false);
  const navigate = useAppNavigate();
  const dynamicPipe: any = useDynamicPipe();
  const uiConfigService = useUiConfig();
  const utils = useUtils();
  const alert = useSnackbar();

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      if (config && config.data && !hasSetDefaultSort.current) {
        const columns: string[] = [];
        const configItems: any[] = [];
        config.data.forEach((cfg: any) => {
          configItems.push(cfg);
          columns.push(getColumn(cfg));
        });
        hasSetDefaultSort.current = true;
        setPrimaryColumns(columns);
        setUiConfig(configItems);
        setRowActions(config.actions || []);
      }
      // Import common properties
      if (!config.commonProperties) {
        const commonProps = await uiConfigService.importCommonProperties();
        config.commonProperties = commonProps;
      }
    };
    initializeData();
  }, [config, uiConfigService, primaryColumns]);

  // Update when data changes
  useEffect(() => {
    if (data && data.length > 0) {
      // Set default sort if specified in config
      if (config.defaultActiveSort && sortConfig.key === '') {
        setSortConfig({
          key: config.defaultActiveSort,
          direction: 'desc',
        });
      }
    }
  }, [data, config, sortConfig.key]);

  const renderIcon = (iconName: string) => {
    const LucideIcon = (lucide as any)[iconName];
    if (LucideIcon) {
      return <LucideIcon className="h-5 w-5 text-gray-600" />;
    }
    return (
      <span className="h-5 w-5 text-gray-600 flex items-center justify-center">
        {iconName}
      </span>
    );
  };

  // Sort data
  const sortedData = React.useMemo(() => {
    if (!data || data.length === 0) return [];
    const sortableData = [...data];
    if (sortConfig.key && sortConfig.direction) {
      sortableData.sort((a, b) => {
        // Handle nested properties using lodash get
        const aValue = _.get(a, sortConfig.key);
        const bValue = _.get(b, sortConfig.key);
        if (aValue === bValue) return 0;
        // Handle different types of values
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortConfig.direction === 'asc'
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }
        return sortConfig.direction === 'asc'
          ? aValue > bValue
            ? 1
            : -1
          : bValue > aValue
          ? 1
          : -1;
      });
    }
    return sortableData;
  }, [data, sortConfig]);

  // Pagination
  const paginatedData = React.useMemo(() => {
    if (!sortedData || sortedData.length === 0) return [];
    const start = currentPage * pageSize;
    const end = start + pageSize;
    return sortedData.slice(start, end);
  }, [sortedData, currentPage, pageSize]);

  // Handle sort
  const requestSort = (key: string) => {
    let direction: 'asc' | 'desc' | null = 'asc';
    if (sortConfig.key === key) {
      if (sortConfig.direction === 'asc') {
        direction = 'desc';
      } else if (sortConfig.direction === 'desc') {
        direction = null;
      }
    }
    setSortConfig({ key, direction });
    // If handlers.resetSelection exists, call it with the sorted data
    if (
      handlers.resetSelection &&
      typeof handlers.resetSelection === 'function'
    ) {
      handlers.resetSelection(sortedData);
    }
  };

  // Get column name
  const getColumn = (property: any): string => {
    return property.name;
  };

  // Get column CSS class based on column name
  const getColumnClass = (columnName: string): string => {
    const columnMap: Record<string, string> = {
      Integration_Name_Run_Id: 'column-integration-name-run-id',
      Files: 'column-files',
      Timeframe: 'column-timeframe',
      Records: 'column-records',
      run_id: 'column-run-id run-id-width',
      duration: 'column-duration',
      status: 'status-width',
      action: 'action-width',
      failed: 'failed-width',
    };

    return columnMap[columnName] || '';
  };

  // Check if condition is met for displaying an action
  const displayConditionBased = (item: any, elementData: any): boolean => {
    let permissionCondRes = true;
    if (item.permissionCond) {
      permissionCondRes = utils.checkPerms(item.permissionCond);
    }
    if (!permissionCondRes) {
      return false;
    }
    if (item.dispCondField) {
      if (typeof item.dispCondField === 'object') {
        return item.dispCondField.every((element: string) => {
          const value = _.get(elementData, element);
          if (typeof item.dispCondValue[element] === 'object') {
            if (item.dispCondValue[element].nin) {
              return !item.dispCondValue[element].nin.includes(value);
            }
            if (item.dispCondValue[element].in) {
              return item.dispCondValue[element].in.includes(value);
            }
          }
          return value === item.dispCondValue[element];
        });
      } else {
        const value = _.get(elementData, item.dispCondField);
        return value === item.dispCondValue;
      }
    }
    return true;
  };

  // Handle action click
  const actionHandler = (
    event: React.MouseEvent,
    action: any,
    data: any,
    index: number
  ) => {
    event.stopPropagation();
    const handler = action.clickHandler;
    if (handler && handlers && typeof handlers[handler] === 'function') {
      return handlers[handler](data, index);
    }
  };

  // Get value from nested object
  const getValue = (path: string, data: any, preset = '') => {
    const value = path.split('.').reduce((o, i) => (o ? o[i] : o), data);
    return value !== undefined ? value : preset || '';
  };

  // Get field value with optional pipe transformation
  const getFieldValue = (data: any, property: any, isSubField?: boolean) => {
    let value = property.default || '';
    if (isSubField && property.subField) {
      value = getValue(property.subField, data, property.default);
    } else {
      value = getValue(property.name, data, property.default);
    }
    if (property.valueFormat) {
      value = property.valueFormat['' + value] || value;
    }
    if (!value) {
      value = property.default || '';
    }
    if (property.displayTransform && handlers && handlers[property.displayTransform]) {
      value = handlers[property.displayTransform](value) || value;
    }
    if (
      value !== property.default &&
      (property.pipe || (isSubField && property.subFieldPipe))
    ) {
      if (property.applyPipeCond) {
        if (data[property.applyPipeCond.key] === property.applyPipeCond.value) {
          value =
            dynamicPipe.pipes[
              isSubField ? property.subFieldPipe : property.pipe
            ](value);
        }
      } else {
        value =
          dynamicPipe.pipes[isSubField ? property.subFieldPipe : property.pipe](
            value
          );
      }
    }
    if (property.truncateFileName) {
      value = returnFileName(value);
    }
    return value;
  };

  // Truncate filename for display
  const returnFileName = (value: string) => {
    return `${value.substring(0, 9)}..${value.substring(value.length - 12)}`;
  };

  // Get CSS class name based on element and data
  const getClassName = (elem: any, data: any) => {
    let style = '';
    if (elem && elem.style) {
      style += ' ' + elem.style;
    }
    // Add name-color class when routerLink exists to highlight clickable cells
    if (elem && elem.routerLink) {
      style += ' text-blue-600 hover:text-blue-800';
    }
    if (elem && elem.applyStyleWith) {
      const styleField =
        data[elem.styleField]?.toLowerCase().split(' ').join('') || '';
      style += ` ${elem.applyStyleWith}-${styleField}`;
    }
    return style;
  };

  // Handle row click
  const onRowClick = (element: any, item: any) => {
    if (!item.routerLink && !item.clickHandler) {
      return;
    }
    if (item.clickHandler) {
      return handlers[item.clickHandler](element);
    }
    if (item.subdoc) {
      element = element[item.subdoc];
    }
    if (item.stateProperty) {
      navigate(`${item.routerLink}/${element._id}`, {
        state: { [item.stateProperty]: element, source: item.source },
      });
    } else {
      navigate(`${item.routerLink}/${element._id}`, {
        state: { element, source: item.source },
      });
    }
  };

  // Copy to clipboard
  const copyToClipboard = (event: React.MouseEvent, data: string) => {
    event.stopPropagation();
    navigator.clipboard.writeText(data);
    alert.successAlert(`${data} copied to clipboard`);
  };

  // Toggle selection for multiple items
  const multipleToggleSelection = (selectAll: boolean) => {
    setMultiSelect(selectAll);
    if (selectAll) {
      requiredData.selectedData = [...data];
    } else {
      requiredData.selectedData = [];
    }
    if (handlers['getSelectedElements']) {
      handlers['getSelectedElements'](requiredData.selectedData);
    }
  };

  // Toggle selection for a single item
  const toggleSelection = (item: any) => {
    if (!requiredData.selectedData) {
      requiredData.selectedData = [];
    }

    const itemIndex = requiredData.selectedData.findIndex(
      (selectedItem: any) => selectedItem._id === item._id
    );

    // Create a new array to ensure reactivity
    if (itemIndex === -1) {
      requiredData.selectedData = [...requiredData.selectedData, item];
    } else {
      requiredData.selectedData = [
        ...requiredData.selectedData.slice(0, itemIndex),
        ...requiredData.selectedData.slice(itemIndex + 1),
      ];
    }

    // Update multi-select state if needed
    if (requiredData.selectedData.length === data.length) {
      setMultiSelect(true);
    } else {
      setMultiSelect(false);
    }

    // Call getSelectedElements handler with updated selection
    if (handlers['getSelectedElements']) {
      handlers['getSelectedElements'](requiredData.selectedData);
    }
  };

  // Check if an item is selected
  const isSelected = (item: any): boolean => {
    if (!requiredData.selectedData) {
      requiredData.selectedData = [];
    }
    if (requiredData.selectedData.length !== data.length) {
      if (multiSelect) setMultiSelect(false);
    } else {
      if (!multiSelect) setMultiSelect(true);
    }
    return requiredData.selectedData.some(
      (selectedItem: any) => selectedItem._id === item._id
    );
  };

  // Check if a row is selected
  const isSelectedRow = (item: any): boolean => {
    return (
      requiredData.selectedRow &&
      item &&
      requiredData.selectedRow._id === item._id
    );
  };

  // Select a row
  const selectRow = (row: any) => {
    if (!config.selectRow) {
      return;
    }
    requiredData.selectedRow = row;
    setSelectedRow(row);
    if (
      config.selectRowHandler &&
      typeof handlers[config.selectRowHandler] === 'function'
    ) {
      handlers[config.selectRowHandler](row);
    }
  };

  // Handle page change
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  // Handle page size change
  const handlePageSizeChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setPageSize(parseInt(event.target.value, 10));
    setCurrentPage(0);
  };

  // Calculate total pages
  const totalPages = data ? Math.ceil(data.length / pageSize) : 0;

  return (
    <>
      <style>{customStyles}</style>
      <div className="responsive-table overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 custom-table table-auto">
          <thead className="bg-gray-50">
            <tr>
              {uiConfig.map((item, index) => (
                <th
                  key={`header-${index}`}
                  scope="col"
                  className={`px-6 py-3 text-left text-[14px] font-bold text-black tracking-wider cursor-pointer ${getColumnClass(
                    item.name
                  )} ${item.name === 'actions' ? 'w-24' : ''} small-header`}
                  onClick={() =>
                    item.label !== 'Actions' && item.label !== 'Select'
                      ? requestSort(item.name)
                      : null
                  }
                >
                  <div className="flex items-center">
                    {item.label !== 'Actions' && item.label !== 'Select' ? (
                      <>
                        {item.label}
                        <span className="ml-1">
                          {sortConfig.key === item.name ? (
                            sortConfig.direction === 'asc' ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )
                          ) : (
                            <div className="h-4 w-4"></div>
                          )}
                        </span>
                      </>
                    ) : item.label === 'Select' ? (
                      // <input
                      //   type="checkbox"
                      //   className="custom-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      //   checked={multiSelect}
                      //   onChange={() => multipleToggleSelection(!multiSelect)}
                      // />
                      <Checkbox
                        id={`rds-checkbox-${index}`}
                        label=""
                        checked={multiSelect}
                        onChange={() => multipleToggleSelection(!multiSelect)}
                      ></Checkbox>
                    ) : (
                      item.label
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {paginatedData.length > 0 ? (
              paginatedData.map((element, rowIndex) => (
                <tr
                  key={`row-${rowIndex}`}
                  onClick={() => selectRow(element)}
                  className={`${
                    isSelectedRow(element) ? 'bg-blue-50 hover:bg-blue-50' : ''
                  } 
                  ${
                    element.isHostingPartner
                      ? 'border-l-4 border-blue-600 hosting-row'
                      : ''
                  }`}
                >
                  {uiConfig.map((item, colIndex) => (
                    <td
                      key={`cell-${rowIndex}-${colIndex}`}
                      className={`px-6 py-4 whitespace-nowrap text-[14px] ${getColumnClass(
                        item.name
                      )}`}
                    >
                      {item.type === 'nameWithTS' && (
                        <div>
                          <div>{getFieldValue(element, item)}</div>
                          <div className="flex items-center text-gray-500 text-icon align-middle">
                            <Clock className="h-4 w-4 mr-1 icon-size" />
                            <span className={getClassName(item, element)}>
                              {getFieldValue(element, item, true)}
                            </span>
                          </div>
                        </div>
                      )}
                      {item.type === 'actions' && (
                        <div className="flex space-x-4">
                          {rowActions.map((action, actionIndex) => (
                            <Tooltip title={action.toolTip || action.iconName}>
                              <div key={`action-${actionIndex}`}>
                                <Button
                                  size="icon"
                                  iconVariant="standard"
                                  disabled={
                                    !displayConditionBased(action, element) ||
                                    isView
                                  }
                                  onClick={e =>
                                    actionHandler(e, action, element, rowIndex)
                                  }
                                  className={` ${
                                    !displayConditionBased(action, element) ||
                                    isView
                                      ? 'opacity-50 cursor-not-allowed'
                                      : 'hover:bg-gray-100'
                                  }`}
                                >
                                  <span
                                    className={`material-icons active-action ${
                                      !displayConditionBased(action, element) ||
                                      isView
                                        ? 'disabled-action'
                                        : ''
                                    }`}
                                  >
                                    {action.iconname &&
                                      renderIcon(action.iconname)}
                                  </span>
                                </Button>
                              </div>
                            </Tooltip>
                          ))}
                        </div>
                      )}
                      {item.type === 'select' && (
                        // <input
                        //   type="checkbox"
                        //   className="custom-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        //   checked={isSelected(element)}
                        //   onChange={() => toggleSelection(element)}
                        //   onClick={(e) => e.stopPropagation()}
                        // />
                        <Checkbox
                          id={`rds-checkbox-col-${colIndex}`}
                          label=""
                          checked={isSelected(element)}
                          onChange={() => toggleSelection(element)}
                        ></Checkbox>
                      )}
                      {item.type === 'fieldSelect' && (
                        <Checkbox
                          id={`rds-checkbox-col-${colIndex}`}
                          label=""
                          checked={!!getFieldValue(element, item, false)}
                          disabled={item.disable}
                        ></Checkbox>
                      )}
                      {item.type === 'boolean' && (
                        <Checkbox
                          id={`rds-checkbox-col-${colIndex}`}
                          label=""
                          checked={getFieldValue(element, item)}
                          disabled
                        ></Checkbox>
                      )}
                      {![
                        'actions',
                        'nameWithTS',
                        'boolean',
                        'fieldSelect',
                        'select',
                      ].includes(item.type) && (
                        <div
                          onClick={() => onRowClick(element, item)}
                          className={`${getClassName(item, element)} ${
                            item.routerLink ? 'cursor-pointer' : ''
                          }`}
                        >
                          <Tooltip
                            title={
                              item.toolTip &&
                              getFieldValue(element, item) ===
                                item.toolTip.value &&
                              getFieldValue(element, item, true) !==
                                item.default
                                ? getFieldValue(element, item, true)
                                : ''
                            }
                          >
                            <span
                              className={`truncate max-w-xs ${
                                item.routerLink ? 'font-medium' : ''
                              }`}
                            >
                              <EllipsisText
                                ellipsisMaxLength={item?.ellipsisMaxLength}
                                ellipsisContent={`${getFieldValue(
                                  element,
                                  item
                                )}${
                                  element.isHostingPartner &&
                                  item.showHostingPartner
                                    ? ' (Hosting Partner)'
                                    : ''
                                }`}
                                content={
                                  <>
                                    {getFieldValue(element, item) + ''}
                                    {element.isHostingPartner &&
                                      item.showHostingPartner && (
                                        <span className="block text-xs text-gray-500 hosting-subtext">
                                          (Hosting Partner)
                                        </span>
                                      )}
                                    {item.copy === true &&
                                      getFieldValue(element, item) !==
                                        item.default && (
                                        <Tooltip title="Copy email to clipboard">
                                          <span
                                            onClick={e =>
                                              copyToClipboard(
                                                e,
                                                getFieldValue(element, item)
                                              )
                                            }
                                            className="ml-2 text-gray-400 hover:text-gray-600 copy-icon"
                                          >
                                            <Copy className="h-4 w-4 inline-block" />
                                          </span>
                                        </Tooltip>
                                      )}
                                  </>
                                }
                              ></EllipsisText>
                            </span>
                          </Tooltip>
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={primaryColumns.length}
                  className="px-6 py-4 text-center text-gray-500 italic font-italic mt-30 mb-30"
                >
                  No results found!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {showPagination && (
        <div className="pagination flex items-center justify-end border-t border-gray-200 px-4 py-6">
          <div className="flex items-center text-sm text-gray-500">
            <span className="mr-2 text-[#1d2939]">Items per page:</span>
            <div className="relative inline-block mr-4">
              <select
                value={pageSize}
                onChange={handlePageSizeChange}
                className="select-pagination w-[85px] h-[40px] font-bold text-[#1d2939] appearance-none border border-gray-300 rounded pl-2 pr-6 py-0.5 text-sm focus:outline-none"
              >
                {[5, 10, 20].map(size => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-1 flex items-center px-2">
                <MdArrowDropDown className="h-6 w-6 transition-transform text-[dimgray]" />
              </div>
            </div>
            <span className="mr-4 text-[#1d2939]">
              1 – {Math.min(pageSize, data.length)} of {data.length}
            </span>
            <div className="flex">
              <Button
                size="icon"
                onClick={() => handlePageChange(Math.max(0, currentPage - 1))}
                disabled={currentPage === 0}
              >
                <ChevronLeft />
              </Button>
              <Button
                size="icon"
                onClick={() =>
                  handlePageChange(Math.min(totalPages - 1, currentPage + 1))
                }
                disabled={currentPage === totalPages - 1}
              >
                <ChevronRight />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DynamicTable;
