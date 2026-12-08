import React, { useState, useEffect, useRef } from 'react';
import { FiSearch, FiPlus } from 'react-icons/fi';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import CreateEditErrorCodeMapping from './CreateEditErrorCodeMapping';
import { Button, Divider, TextField, AdvancedSelectableDataTable } from '@lm-org/rds';

// TypeScript interfaces
export interface ErrorCodeMapping {
  rcxErrorCode: string;
  errorCodeDes?: string;
  mappedErrorCode: string;
  mappedErrorDescription: string;
}

interface ErrorCode {
  value: string;
  desc: string;
  label?: string;
}

interface HandlerFunctions {
  getEnumsByType: (type: string) => ErrorCode[];
  handleIsModifiedChange?: (modified: boolean) => void;
}

interface ErrorCodeMappingPropertiesProps {
  data: ErrorCodeMapping[];
  handlers: HandlerFunctions;
  isView?: boolean;
  dataChange: (data: ErrorCodeMapping[]) => void;
}

const ErrorCodeMappingProperties: React.FC<ErrorCodeMappingPropertiesProps> = ({
  data,
  handlers,
  isView = false,
  dataChange,
}) => {
  const [innerData, setInnerData] = useState<ErrorCodeMapping[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [errorCodes, setErrorCodes] = useState<ErrorCode[]>([]);
  const [searchedValue, setSearchedValue] = useState('');
  const [dataCollection, setDataCollection] = useState<ErrorCodeMapping[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentRow, setCurrentRow] = useState<ErrorCodeMapping | null>(null);

  const sortRef = useRef(null);
  const uiConfigService = useUiConfig();

  // Transform data for AdvancedSelectableDataTable
  const transformData = (data: ErrorCodeMapping[]) => {
    if (!data || !Array.isArray(data)) return [];
    
    return data.map((item, index) => ({
      id: item.rcxErrorCode || `temp-${index}`,
      ...item,
    }));
  };

  // Create columns for AdvancedSelectableDataTable
  const createErrorCodeMappingColumns = (config: any) => {
    if (!config?.data) return [];
    
    return config.data.map((column: any) => {
      let columnConfig = {
        name: column.name,
        label: column.label,
        flex: 0,
        minWidth: 100,
        width: 150,
      };

      switch (column.type) {
        case 'text':
          if (column.name === 'rcxErrorCode') {
            columnConfig = { ...columnConfig, flex: 1.5, minWidth: 150, width: 180 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'errorCodeDes') {
            columnConfig = { ...columnConfig, flex: 2, minWidth: 200, width: 250 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'mappedErrorCode') {
            columnConfig = { ...columnConfig, flex: 1.5, minWidth: 150, width: 180 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'mappedErrorDescription') {
            columnConfig = { ...columnConfig, flex: 2, minWidth: 200, width: 250 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else {
            columnConfig = { ...columnConfig, flex: 1, minWidth: 100, width: 120 };
            return {
              ...columnConfig,
              type: 'string',
            };
          }
        case 'actions':
          return {
            ...columnConfig,
            type: 'actions',
            flex: 0,
            width: 120,
            minWidth: 120,
            actions: config.actions?.map((action: any) => ({
              name: action.clickHandler,
              label: action.toolTip,
              iconname: action.iconname,
              clickHandler: (row: any) => {
                if (action.clickHandler === 'edit') {
                  handleEdit(row);
                } else if (action.clickHandler === 'delete') {
                  handleDelete(row);
                }
              },
              toolTip: action.toolTip,
              disabled: (row: any) => isView,
            })) || [],
          };
        default:
          return {
            ...columnConfig,
            type: 'string',
          };
      }
    });
  };

  // Handler functions
  const handler = {
    edit: handleEdit,
    delete: handleDelete,
  };

  useEffect(() => {
    const initializeComponent = async () => {
      // Fetch the UI config for error code mapping
      const configData =
        (await uiConfigService.getListViewConfig('error-code-mapping')) || {};
      setConfig(configData);

      // Get error codes from handlers
      const codes = handlers.getEnumsByType('RCXErrorCode');
      setErrorCodes(codes);

      // Set initial data
      setInnerData([...data]);

      // Map descriptions to error codes
      mapDescription(data, codes);
    };

    initializeComponent();
  }, []);

  useEffect(() => {
    // Update when external data changes
    if (errorCodes.length > 0) {
      mapDescription(data, errorCodes);
    }
  }, [data]);

  function mapDescription(
    dataToMap: ErrorCodeMapping[] = [],
    codes: ErrorCode[] = errorCodes
  ) {
    const mappedData = dataToMap.map(item => {
      const errCode = codes.find(x => x.value.toString() === item.rcxErrorCode);

      return {
        ...item,
        errorCodeDes: errCode?.desc || 'Description',
      };
    });

    setInnerData(mappedData);
    setDataCollection([...mappedData]);
  }

  function announceSortChange(sortState: any) {
    // Accessibility announcement for sorting (would be implemented differently in React)
    console.log(
      `Sorted ${
        sortState.direction ? sortState.direction + 'ending' : 'cleared'
      }`
    );
  }

  function openDialog(row: ErrorCodeMapping | null = null) {
    setCurrentRow(row);
    setDialogOpen(true);
  }

  function closeDialog(result: ErrorCodeMapping | null) {
    setDialogOpen(false);

    if (result) {
      if (currentRow) {
        // Edit existing error code mapping
        const newData = innerData.map(errorCode =>
          errorCode.rcxErrorCode === currentRow.rcxErrorCode
            ? result
            : errorCode
        );
        updateData(newData);
      } else {
        // Add new error code mapping
        saveNewErrorCode(result);
      }
    }

    setCurrentRow(null);
  }

  function saveNewErrorCode(newErrorCode: ErrorCodeMapping): void {
    const newData = [...innerData, newErrorCode];
    updateData(newData);
  }

  function updateData(newData: ErrorCodeMapping[]) {
    setInnerData(newData);
    dataChange(newData);
    mapDescription(newData, errorCodes);
  }

  function handleEdit(row: ErrorCodeMapping): void {
    setCurrentRow(row);
    setDialogOpen(true);
  }

  function handleDelete(row: ErrorCodeMapping): void {
    const index = innerData.findIndex(
      errorCode => errorCode.rcxErrorCode === row.rcxErrorCode
    );

    if (index !== -1) {
      const newData = [
        ...innerData.slice(0, index),
        ...innerData.slice(index + 1),
      ];

      updateData(newData);
    }
  }

  function getClassName(statusParam: string) {
    return `status-${statusParam.toLowerCase()}`;
  }

  function getString(input: string) {
    return `${
      input.charAt(0).toUpperCase() + input.slice(1).replace('_', ' ')
    }`;
  }

  function transform(value: any) {
    return Array.from(value);
  }

  function normalField(item: string) {
    return !actionField(item) && !statusField(item);
  }

  function actionField(item: string) {
    return item === 'actions';
  }

  function statusField(item: string) {
    return item === 'status';
  }

  function formatLabel(totalMinutes?: number): string {
    if (totalMinutes) {
      if (totalMinutes > 60) {
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        return `${hours} hr ${minutes} min`;
      } else {
        return totalMinutes === 60
          ? `${totalMinutes} hr`
          : `${totalMinutes} min`;
      }
    } else {
      return '';
    }
  }

  function onSearchInputValueChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const value = event.target.value.toLowerCase();
    setSearchedValue(value);

    if (value.length) {
      const filtered = dataCollection.filter(
        el =>
          el.rcxErrorCode.toString().includes(value) ||
          (el.errorCodeDes && el.errorCodeDes.toLowerCase().includes(value))
      );
      setInnerData([...filtered]);
    } else {
      setInnerData([...dataCollection]);
    }
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="px-8 pt-6 pb-4">
        <div className="text-base font-semibold text-gray-900">
            <span className="text-lg font-semibold text-gray-800">
              Error Code Mapping
            </span>
        </div>
        <Divider className="py-2" />
      </div>

      {/* Content */}
      <div className="p-3.5">
        <div className="mx-3 border border-gray-200 rounded">
          {/* Title and Search Bar */}
          <div className="flex justify-between items-center p-4 border-b border-gray-200">
            <div>
              <div className="relative w-[370px]">
                {/* <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="h-5 w-5 text-gray-400" />
                </div> */}
                <TextField
                  id="search-input"
                  label=""
                  type="text"
                  // className="block w-[370px] pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Search by Error Code or Description"
                  onChange={onSearchInputValueChange}
                  value={searchedValue}
                  prefix={<FiSearch />}
                />
              </div>
            </div>

            {!isView && (
              <Button
                variant="filled"
                // className="text-white px-4 py-2 flex items-center"
                onClick={() => openDialog(null)}
                leftIcon={<FiPlus className="mr-2 h-5 w-5" />}
                disabled={true}
              >
                {/* <FiPlus className="mr-2 h-4 w-4" /> */}
                Create New
              </Button>
            )}
          </div>

          {/* Table */}
          <div className="w-full">
            <div className="overflow-x-auto">
              {config && (
                <AdvancedSelectableDataTable
                  title="Error Code Mapping"
                  description="Manage and monitor your error code mapping configurations"
                  rows={transformData(innerData)}
                  columns={createErrorCodeMappingColumns(config)}
                  checkboxSelection={false}
                  selectedRow={null}
                  onRowClick={() => {}}
                  showColumnFilters={false}
                  showFilters={false}
                  showPagination={true}
                  pageSizeOptions={[5, 10, 20]}
                  paginationModel={{ page: 0, pageSize: 10 }}
                  rowHeight={64}
                  className="rounded-lg advanced-selectable-datatable"
                  autoHeight={false}
                  iconSize="large"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dialog */}
      {dialogOpen && (
        <CreateEditErrorCodeMapping
          open={dialogOpen}
          onClose={closeDialog}
          data={{
            row: currentRow,
            handlers: handlers,
            errorCodes: errorCodes,
          }}
        />
      )}
    </div>
  );
};

export default ErrorCodeMappingProperties;
