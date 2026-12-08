import React, { useState, useEffect } from 'react';
import {
  Card,
  Menu,
  MenuItem,
  IconButton,
  Tooltip,
  Select,
  SelectChangeEvent,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import _ from 'lodash';
import { useDynamicPipe } from '@/services/dynamic-pipe/useDynamicPipe';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import * as lucide from 'lucide-react';
import { MdArrowDropDown } from 'react-icons/md';

interface DynamicGridProps {
  config: any;
  data: any[];
  handler: any;
  showPagination?: boolean;
}

const DynamicGrid: React.FC<DynamicGridProps> = ({
  config = {},
  data = [],
  handler = {},
  showPagination = true,
}: any) => {
  const [sections, setSections] = useState<any[]>([]);
  const [currentPageData, setCurrentPageData] = useState<any[]>([]);
  const [cardViewType, setCardViewType] = useState<string>('');
  const [commonProperties, setCommonProperties] = useState<any>({});
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(6);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [activeRow, setActiveRow] = useState<any>(null);
  const [sortedData, setSortedData] = useState<any[]>([]);
  const [dataLoaded, setDataLoaded] = useState<boolean>(false);
  const navigate = useAppNavigate();
  const pipeService: any = useDynamicPipe();
  const uiConfigService = useUiConfig();
  const utilService = useUtils();

  // Sort data by updatedAt in descending order (newest first)
  useEffect(() => {
    if (data !== undefined && Array.isArray(data)) {
      setDataLoaded(true);
      const sorted = [...data].sort((a, b) => {
        const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        return dateB - dateA; // Descending order (newest first)
      });
      setSortedData(sorted);
    }
  }, [data]);

  // Initialize data when props change
  useEffect(() => {
    if (sortedData.length > 0) {
      initializeData();
    }
  }, [sortedData, config]);

  // Load common properties
  useEffect(() => {
    const loadConfig = async () => {
      const properties = await uiConfigService.importCommonProperties();
      setCommonProperties(properties);
    };
    loadConfig();
  }, []);

  // Set up pagination
  useEffect(() => {
    handlePageChange(0, pageSize);
  }, [sortedData, pageSize]);

  // Initialize component data
  const initializeData = () => {
    setSections(config?.sections || []);
    setCardViewType(data?.cardViewType || '');
    if (config?.paginationOptions) {
      setPageSize(config.paginationOptions.pageSize || 6);
    }
    handlePageChange(0, pageSize);
  };

  // Handle pagination
  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage);
    const startIndex = newPage * newPageSize;
    const endIndex = startIndex + newPageSize;
    setCurrentPageData(sortedData?.slice(startIndex, endIndex) || []);
  };

  // Handle page size change
  const handlePageSizeChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const newPageSize = Number(event.target.value);
    setPageSize(newPageSize);
    handlePageChange(0, newPageSize);
  };

  // Menu handlers
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, row: any) => {
    setAnchorEl(event.currentTarget);
    setActiveRow(row);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setActiveRow(null);
  };

  // Status class helper
  const getStatusClass = (status: string): string => {
    const statusLower = (status || 'published')
      .toLowerCase()
      .replace(/\s+/g, '');
    return `border rounded px-2.5 py-1 text-xs font-medium h-auto status status-${statusLower}`;
  };

  // Status color helper
  const getStatusColors = (status: string): string => {
    const statusMap: Record<string, string> = {
      revision: 'border-amber-500 text-amber-900',
      publishpending: 'border-amber-500 text-amber-900',
      paused: 'border-blue-600 text-blue-900',
      published: 'border-green-500 text-green-800',
      failed: 'border-amber-500 text-amber-900',
      publishfailed: 'border-amber-500 text-amber-900',
      succeeded: 'border-green-500 text-green-800',
      processing: 'border-blue-600 text-blue-900',
    };
    return (
      statusMap[status.toLowerCase().split(' ').join('')] ||
      'border-gray-300 text-gray-700'
    );
  };

  // Style class helper
  const getClassName = (elem: any, data: any) => {
    let style = '';
    if (elem?.style) {
      style += ' ' + elem.style + ' text-[#0b4a87]';
    }
    if (elem?.applyStyleWith) {
      style +=
        ' ' +
        `${elem.applyStyleWith}-${data[elem.styleField]
          ?.toLowerCase()
          .split(' ')
          .join('')}`;
    }
    return style;
  };

  // Disable condition based helper
  const disableConditionBased = (item: any, elementData: any) => {
    let permissionCondRes = true;
    if (item.permissionCond) {
      permissionCondRes = utilService.checkPerms(item.permissionCond);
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

  // Row click handler
  const onRowClick = (element: any, item: any) => {
    if (item.routerLink) {
      if (item.subdoc) {
        navigate(`${item.routerLink}/${element[item.subdoc]['_id']}`, {
          state: { source: item.source },
        });
      } else {
        navigate(`${item.routerLink}/${element._id}`, {
          state: item.routerLink.includes('integrations') ? { source: item.source, properties: element } : { source: item.source },
        });
      }
    }
  };

  // Action handler
  const actionHandler = (action: any, data: any) => {
    if (
      action.clickHandler &&
      typeof handler[action.clickHandler] === 'function'
    ) {
      handleMenuClose();
      return handler[action.clickHandler](data);
    }
  };

  // Helpers for field values
  const getValue = (path: string, data: any, preset = '') => {
    const value = path.split('.').reduce((o, i) => (o ? o[i] : o), data);
    return value || preset || '';
  };

  const getFieldValue = (data: any, property: any, isSubField?: boolean) => {
    let value = property.default || '';
    if (isSubField && property.subField) {
      value = getValue(property.subField, data, property.default);
    } else {
      value = getValue(property.name, data, property.default);
    }
    if (property.pipe || (isSubField && property.subFieldPipe)) {
      value =
        pipeService.pipes[isSubField ? property.subFieldPipe : property.pipe](
          value
        );
    }
    return value;
  };

  const pipe = (value: any, pipeName: string | undefined): any => {
    if (pipeName) {
      return pipeService.pipes[pipeName](value);
    }
    return value;
  };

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

  // Find title field from config
  const getTitleField = (row: any) => {
    const titleSection = config.data?.find(
      (section: any) => section.section === 'section1'
    );
    if (titleSection && titleSection.fields && titleSection.fields.length > 0) {
      const titleField = titleSection.fields[0];
      return getFieldValue(row, titleField);
    }
    return '';
  };

  // Calculate total pages
  const totalPages = Math.ceil((sortedData?.length || 0) / pageSize);
  const currentStart = sortedData?.length ? page * pageSize + 1 : 0;
  const currentEnd = Math.min((page + 1) * pageSize, sortedData?.length || 0);

  return (
    <div className="my-6">
      {/* Grid with 3 columns per row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-1">
        {currentPageData.map((row, rowIndex) => (
          <Card
            key={rowIndex}
            className="mx-2.5 mb-5 p-2.5 pb-0 border border-gray-200 rounded-lg"
          >
            {/* Card Header with fixed layout matching screenshot */}
            <div className="p-4 pb-0">
              {/* Top Row with Status and Menu */}
              <div className="flex justify-between items-center mb-2">
                {/* Status Button - Using dynamic data */}
                <div
                  className={`border rounded py-1 px-3 text-xs ${getStatusColors(
                    row.status || 'revision'
                  )}`}
                >
                  {row.status || 'Revision'}
                </div>

                {/* Menu Button */}
                <IconButton
                  onClick={e => handleMenuOpen(e, row)}
                  size="small"
                  className="p-1"
                >
                  <MoreVertIcon fontSize="small" />
                </IconButton>

                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl) && activeRow === row}
                  onClose={handleMenuClose}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                  {config.actions?.map((action: any, index: number) => (
                    <MenuItem
                      key={index}
                      disabled={!disableConditionBased(action, row)}
                      onClick={() => actionHandler(action, row)}
                      className="text-gray-800 font-medium text-sm"
                    >
                      <span className="material-icons text-base mr-4">
                        {action.iconname && renderIcon(action.iconname)}
                      </span>
                      <span>{action.name}</span>
                    </MenuItem>
                  ))}
                </Menu>
              </div>

              {/* Title Text - Using dynamic data */}
              <div className="border-b border-gray-200 pb-3">
                {config.data?.map(
                  (section: any, sectionIndex: number) =>
                    section.section === 'section1' &&
                    section.fields.map((field: any, fieldIndex: number) => (
                      <h3
                        key={`${sectionIndex}-${fieldIndex}`}
                        className="text-blue-800 text-lg font-semibold cursor-pointer mb-2 max-w-xs"
                      >
                        <Tooltip title={getFieldValue(row, field)}>
                          <span className="block truncate w-full">
                            {getFieldValue(row, field)}
                          </span>
                        </Tooltip>
                      </h3>
                    ))
                )}
              </div>
            </div>

            {/* Card Content - Using dynamic data */}
            <div className="px-4 pt-1 pb-4 ">
              {/* Updated Info Section */}
              {config.data?.map(
                (section: any, sectionIndex: number) =>
                  section.section === 'updateInfo' &&
                  section.fields.map((field: any, fieldIndex: number) => (
                    <div key={`update-${fieldIndex}`} className="">
                      <div className="text-sm text-gray-600 flex items-center mb-2">
                        <span>{field.label || 'Last Updated By'}</span>
                        <span className="text-blue-800 ml-1 font-medium">
                        {getFieldValue(row, field) || 'admin'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 flex items-center mb-4">
                        <span className="material-icons text-xs mr-1">
                        schedule
                      </span>
                      <span>
                        {pipe(
                          row[field.time || 'updatedAt'],
                          'dateTimeFormat'
                        ) || 'May 17, 2023 10:14 PM'}
                      </span>
                    </div>
                  </div>
                  ))
              )}

              {/* Display sections that aren't section1 or updateInfo */}
              {config.data
                ?.filter(
                  (section: any) =>
                    section.section &&
                    section.section !== 'section1' &&
                    section.section !== 'updateInfo'
                )
                ?.map(
                  (
                    section: any,
                    sectionIndex: number,
                    filteredArray: any[]
                  ) => {
                    const isLast = sectionIndex === filteredArray.length - 1;

                    return (
                      <div
                        key={sectionIndex}
                        className={`${
                          !isLast
                            ? 'border-b border-gray-200 pt-1 pb-3 mb-3'
                            : ''
                        }`}
                      >
                        {section.singleRow ? (
                          <div className="flex gap-4 mb-3">
                            {section.fields?.map((field: any, fieldIndex: number) => (
                              <div key={fieldIndex} className="flex-1 min-w-0">
                                <div className="text-gray-500 text-xs font-semibold mb-1 min-w-0">
                                  <span className="block truncate">
                                    {field.label}
                                  </span>
                                </div>

                                <Tooltip title={getFieldValue(row, field)}>
                                  <div
                                    className={`text-sm ${getClassName(field, row)} min-w-0`}
                                    onClick={() => onRowClick(row, field)}
                                  >
                                    <span className="block truncate">
                                      {getFieldValue(row, field)}
                                    </span>
                                  </div>
                                </Tooltip>
                              </div>
                            ))}
                          </div>

                        ) : (
                          <div>
                            {section.fields?.map(
                              (field: any, fieldIndex: number) => {
                                switch (field.displayType) {
                                  case 'noLabel':
                                    return (
                                      <div
                                        key={fieldIndex}
                                        className="font-normal text-xs text-gray-800 mt-4 max-w-xs"
                                      >
                                        <Tooltip
                                          title={getFieldValue(row, field)}
                                        >
                                          <span
                                            className={
                                              field.ellipsis
                                                ? 'block truncate w-full'
                                                : ''
                                            }
                                          >
                                            {getFieldValue(row, field)}
                                          </span>
                                        </Tooltip>
                                      </div>
                                    );
                                  case 'updateInfo':
                                    return (
                                      <div
                                        key={fieldIndex}
                                        className="font-medium text-sm text-gray-500 my-2.5"
                                      >
                                        <span className="text-gray-800">
                                          {field.label}
                                        </span>{' '}
                                        {getFieldValue(row, field)}
                                        <div className="flex items-center">
                                          <div className="relative top-0.5 mr-1.5">
                                            <span className="material-icons text-xs">
                                              schedule
                                            </span>
                                          </div>
                                          <span className="font-semibold text-xs text-gray-500">
                                            {pipe(
                                              row[field.time],
                                              'dateTimeFormat'
                                            )}
                                          </span>
                                        </div>
                                      </div>
                                    );
                                  default:
                                    return (
                                      <div key={fieldIndex} className="mb-2.5">
                                        <div className="font-bold text-xs text-gray-500 mb-0.5">
                                          {field.label}
                                        </div>
                                        <div className="font-normal text-sm">
                                          {getFieldValue(row, field)}
                                        </div>
                                      </div>
                                    );
                                }
                              }
                            )}
                          </div>
                        )}
                      </div>
                    );
                  }
                )}

              {/* Extra separator at bottom with dash, if any field has displayType='separator' */}
              {config.data?.some((section: any) =>
                section.fields?.some(
                  (field: any) => field.displayType === 'separator'
                )
              ) && (
                <div className="border-t border-gray-200 mt-4 pt-4">
                  <div className="text-sm text-gray-500">-</div>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {dataLoaded && sortedData.length === 0 && (
        <div className="flex justify-center text-base italic my-7.5">
          No results found!
        </div>
      )}

      {/* Pagination exactly matching screenshot */}
      {showPagination && data && (
        <div className="flex items-center justify-end mt-6 space-x-4">
          <div className="flex items-center">
            <span className="text-sm text-[#1d2939] mr-4">Items per page:</span>
            {/* <Select
              value={pageSize}
              onChange={handlePageSizeChange}
              className="select-pagination w-[85px] h-[40px] font-bold text-[#1d2939] appearance-none bg-[--md-sys-color-surface] border border-gray-300 rounded pl-2 pr-6 py-0.5 text-sm"
              size="small"
              variant="outlined"
              sx={{ 
                minWidth: '65px', 
                '.MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' },
                height: '32px'
              }}
            >
              <MenuItem value={6}>6</MenuItem>
              <MenuItem value={12}>12</MenuItem>
              <MenuItem value={24}>24</MenuItem>
              <MenuItem value={48}>48</MenuItem>
            </Select> */}
            <div className="relative inline-block mr-4">
              <select
                value={pageSize}
                onChange={handlePageSizeChange}
                className="select-pagination w-[85px] h-[40px] font-bold text-[#1d2939] appearance-none bg-[--md-sys-color-surface] border border-gray-300 rounded pl-2 pr-6 py-0.5 text-sm focus:outline-none"
              >
                {[6, 12, 18].map(size => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-1 flex items-center px-2">
                <MdArrowDropDown className="h-6 w-6 transition-transform text-[dimgray]" />
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <span className="text-sm text-gray-600 mr-8">
              {`${currentStart} – ${currentEnd} of ${sortedData.length}`}
            </span>

            <div className="flex">
              <IconButton
                size="small"
                disabled={page === 0}
                onClick={() => handlePageChange(page - 1, pageSize)}
                sx={{ padding: '4px' }}
              >
                <KeyboardArrowLeftIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                disabled={page >= totalPages - 1}
                onClick={() => handlePageChange(page + 1, pageSize)}
                sx={{ padding: '4px' }}
              >
                <KeyboardArrowRightIcon fontSize="small" />
              </IconButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DynamicGrid;
