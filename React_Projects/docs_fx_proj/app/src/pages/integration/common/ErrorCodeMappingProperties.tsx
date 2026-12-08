import React, { useState, useEffect, useRef } from 'react';
import { FiSearch, FiPlus } from 'react-icons/fi';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import DynamicTable from '@/components/common/DynamicTable/DynamicTable';
import CreateEditErrorCodeMapping from './CreateEditErrorCodeMapping';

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
  dataChange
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

  // Handler functions
  const handler = {
    edit: handleEdit,
    delete: handleDelete
  };

  useEffect(() => {
    const initializeComponent = async () => {
      // Fetch the UI config for error code mapping
      const configData = await uiConfigService.getListViewConfig('error-code-mapping') || {};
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

  function mapDescription(dataToMap: ErrorCodeMapping[] = [], codes: ErrorCode[] = errorCodes) {
    const mappedData = dataToMap.map(item => {
      const errCode = codes.find(
        (x) => x.value.toString() === item.rcxErrorCode
      );
      
      return {
        ...item,
        errorCodeDes: errCode?.desc || 'Description'
      };
    });
    
    setInnerData(mappedData);
    setDataCollection([...mappedData]);
  }

  function announceSortChange(sortState: any) {
    // Accessibility announcement for sorting (would be implemented differently in React)
    console.log(`Sorted ${sortState.direction ? sortState.direction + 'ending' : 'cleared'}`);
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
        const newData = innerData.map((errorCode) =>
          errorCode.rcxErrorCode === currentRow.rcxErrorCode ? result : errorCode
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
      (errorCode) => errorCode.rcxErrorCode === row.rcxErrorCode
    );
    
    if (index !== -1) {
      const newData = [
        ...innerData.slice(0, index),
        ...innerData.slice(index + 1)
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
        return totalMinutes === 60 ? `${totalMinutes} hr` : `${totalMinutes} min`;
      }
    } else {
      return '';
    }
  }

  function onSearchInputValueChange(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.target.value.toLowerCase();
    setSearchedValue(value);
    
    if (value.length) {
      const filtered = dataCollection.filter(
        (el) =>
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
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="text-base font-semibold text-gray-900">
          <p className="text-base font-semibold text-gray-900">Error Code Mapping</p>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-3.5">
        <div className="mx-3 border border-gray-200 rounded">
          {/* Title and Search Bar */}
          <div className="flex justify-between items-center p-4 border-b border-gray-200">
            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="search"
                  className="block w-[370px] pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Search by Error Code or Description"
                  onChange={onSearchInputValueChange}
                  value={searchedValue}
                />
              </div>
            </div>
            
            {!isView && (
              <button
                className="bg-[#0b4a87] hover:bg-[#093a6b] text-white px-4 py-2 rounded flex items-center"
                onClick={() => openDialog(null)}
              >
                <FiPlus className="mr-2 h-4 w-4" />
                Create New
              </button>
            )}
          </div>
          
          {/* Table */}
          <div className="w-full">
            <div className="overflow-x-auto">
              {config && (
                <DynamicTable
                  config={config}
                  data={innerData}
                  isView={isView}
                  handlers={handler}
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
            errorCodes: errorCodes
          }}
        />
      )}
    </div>
  );
};

export default ErrorCodeMappingProperties;