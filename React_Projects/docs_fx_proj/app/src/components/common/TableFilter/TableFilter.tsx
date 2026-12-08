import React, { useState, useEffect } from 'react';
import { StatusFilter } from '../StatusFilter';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import DropDownWithSearch from '../DropDownWithSearch/DropDownWithSearch';
import { RefreshCw, Search } from 'lucide-react';
import DateRangePicker from '../DateRangePicker/DateRangePicker';

interface Option {
  id: string;
  name: string;
}

interface TableFilterProps {
  searchValue?: string;
  startDate?: any;
  endDate?: any;
  statusFilter?: string;
  tableData?: any[];
  config?: any;
  handlers?: any;
  pageName?: string;
  onStartTimeChange?: (date: string | null) => void;
  onEndTimeChange?: (date: string | null) => void;
  onFilterChange?: (options: any) => void;
  onInputChange?: (value: string) => void;
  onStatusChange?: (status: string) => void;
  onSearchValueChange?: (options: { input: string }) => void;
}

const TableFilter: React.FC<TableFilterProps> = ({
  searchValue = '',
  startDate = null,
  endDate = null,
  statusFilter = 'all',
  tableData = [],
  config = {},
  handlers = {},
  pageName = '',
  onStartTimeChange,
  onEndTimeChange,
  onFilterChange,
  onInputChange,
  onStatusChange,
  onSearchValueChange
}) => {
  const [cfgOpt, setCfgOpt] = useState<any>({});
  const [inputFieldValue, setInputFieldValue] = useState<any[]>([]);
  const [dataFromChild, setDataFromChild] = useState<any[]>([]);
  const [refresh, setRefresh] = useState(false);
  const [currentSearchValue, setCurrentSearchValue] = useState(searchValue);
  const [dateRange, setDateRange] = useState({
    start: startDate ? new Date(startDate) : null,
    end: endDate ? new Date(endDate) : null
  });
  const [integrationNameOptions, setIntegrationNameOptions] = useState<Option[]>([]);
  const [runIdOptions, setRunIdOptions] = useState<Option[]>([]);
  const [partnerNameOptions, setPartnerNameOptions] = useState<Option[]>([]);
  const [currentStatusFilter, setCurrentStatusFilter] = useState(statusFilter);

  const { getListViewConfig } = useUiConfig();
  const utilsService = useUtils();

  // Initialize component
  useEffect(() => {
    const initializeComponent = async () => {
      const configData = await getListViewConfig('runhistory');
      if (configData) {
        config = configData;
        setCfgOpt(configData?.filterOptions || {});
        setRefresh(configData?.refresh ?? false);
      }
    };

    initializeComponent();
  }, []);

  useEffect(() => {
    getDropDownOptions(tableData);
    setCfgOpt(config?.filterOptions);
    if (!dataFromChild.length && tableData && tableData.length) {
      setDataFromChild([...tableData]);
    }
    if (config && config.element && config.runId) {
      setInputFieldValue([config.element]);
      config.element = '';
    }
  }, [tableData, config]);

  const getRefreshData = () => {
    if (handlers && typeof handlers.getRefresh === 'function') {
      handlers.getRefresh();
    }
  };

  useEffect(() => {
    setCurrentStatusFilter(statusFilter);
  }, [statusFilter]);

  useEffect(() => {
    setDateRange({
      start: startDate ? new Date(startDate) : null,
      end: endDate ? new Date(endDate) : null
    });
  }, [startDate, endDate]);

  const getDropDownOptions = (data: any[]) => {
    if (!data) return;

    const newRunIdOptions: Option[] = [...runIdOptions];
    const newIntegrationNameOptions: Option[] = [...integrationNameOptions];
    const newPartnerNameOptions: Option[] = [...partnerNameOptions];

    for (const item of data) {
      const runIdArray = newRunIdOptions.map(obj => obj.name);
      const uniqueRunIdSet = new Set(runIdArray);
      const uniqueRunIdArray = Array.from(uniqueRunIdSet);

      if (!uniqueRunIdArray.includes(item.runId)) {
        const runIdObj = {
          name: item.runId,
          id: item._id
        };
        newRunIdOptions.push(runIdObj);
      }

      if (item.integrationId) {
        const integrationNameArray = newIntegrationNameOptions.map(obj => obj.name);
        const uniqueIntegrationNameSet = new Set(integrationNameArray);
        const uniqueIntegrationNameArray = Array.from(uniqueIntegrationNameSet);

        if (!uniqueIntegrationNameArray.includes(item.integrationId.name)) {
          newIntegrationNameOptions.push({
            name: item.integrationId.name,
            id: item.integrationId._id
          });
        }
      }

      if (item.partner) {
        const partnerNameArray = newPartnerNameOptions.map(obj => obj.name);
        const uniquePartnerNameSet = new Set(partnerNameArray);
        const uniquePartnerNameArray = Array.from(uniquePartnerNameSet);

        if (!uniquePartnerNameArray.includes(item.partner.name)) {
          newPartnerNameOptions.push({
            name: item.partner.name,
            id: item.partner._id
          });
        }
      }
    }

    setRunIdOptions(newRunIdOptions);
    setIntegrationNameOptions(newIntegrationNameOptions);
    setPartnerNameOptions(newPartnerNameOptions);

    if (config) {
      config['Integration'] = newIntegrationNameOptions;
      config['Run Id'] = newRunIdOptions;
      config['Partner'] = newPartnerNameOptions;
    }
  };

  const handleFilterChange = (options: any) => {
    if (onFilterChange) {
      onFilterChange(options);
    }
  };

  const getFormattedDate = (dateValue: Date | null): string | null => {
    if (dateValue) {
      return dateValue.toISOString();
    }
    return null;
  };

  const handleStatusChange = (status: string) => {
    setCurrentStatusFilter(status);
    if (onStatusChange) {
      onStatusChange(status);
    }
  };

  const handleSearchValueChange = (options: { input: string }) => {
    setCurrentSearchValue(options.input);
    if (onSearchValueChange) {
      onSearchValueChange(options);
    }
  };

  const resetFilters = () => {
    setRunIdOptions([]);
    setIntegrationNameOptions([]);
    setPartnerNameOptions([]);
    setCurrentStatusFilter('all');
    setInputFieldValue([]);
    setDateRange({ start: null, end: null });

    if (config && config.filters) {
      config.filters = {};
      config.startDate = null;
      config.endDate = null;
      config.searchValue = '';
    }

    if (onStatusChange) onStatusChange('all');
    if (onFilterChange) onFilterChange([[], '']);
    if (onStartTimeChange) onStartTimeChange(null);
    if (onEndTimeChange) onEndTimeChange(null);
    if (onSearchValueChange) onSearchValueChange({ input: '' });

    utilsService.resetPageFilters(pageName);
  };

  const getSelectedValue = (list: Option[] = [], fieldName: string) => {
    const filters = config?.filters?.[fieldName] || [];
    const filterArray = Array.isArray(filters) ? filters : [filters];
    return list.filter(item => filterArray.includes(item.name));
  };

  return (
    <div className="border border-gray-200 rounded-md shadow-sm">
      {/* Search Section */}
      <div className="flex items-center justify-between p-4">
        <StatusFilter
          statusFilter={currentStatusFilter}
          onFilterChange={handleStatusChange}
        />

        <div className="w-[350px]">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400"></Search>
            </div>
            <input
              type="search"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Search by Integration Name or Run Id"
              value={currentSearchValue}
              onChange={(e) => handleSearchValueChange({ input: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="flex items-center justify-between p-4 border-t border-b border-gray-200">
        <div className="flex flex-1 space-x-4">
          {/* Dropdown Filters */}
          {cfgOpt && Object.entries(cfgOpt || {}).map(([key, value]: [string, any]) => (
            <div key={key} className={`w-full sm:w-1/2 md:w-1/3 lg:w-1/5 pr-4 ${value.class === 'small-dropdown' ? 'lg:w-[18%]' :
              value.class === 'big-dropdown' ? 'lg:w-[23%]' : ''
              }`}>
              <DropDownWithSearch
                key={key}
                placeHolder={value.placeholder}
                placeHolderSearchBox={value.searchplaceholder}
                label={value.label}
                multiple={true}
                selectBoxOptions={config?.[value.label]}
                selectedValue={getSelectedValue(config?.[value.label], value.field)}
                fieldName={value.field}
                onValueChange={handleFilterChange}
              />
            </div>
          ))}

          {/* Date Range Picker */}
          <div>
            <DateRangePicker
              fromTime={dateRange.start}
              toTime={dateRange.end}
              onStartDateChange={(date) => {
                const formattedDate = date ? getFormattedDate(date) : null;
                setDateRange(prev => ({ ...prev, start: date }));
                if (onStartTimeChange) {
                  onStartTimeChange(formattedDate);
                }
              }}
              onEndDateChange={(date) => {
                const formattedDate = date ? getFormattedDate(date) : null;
                setDateRange(prev => ({ ...prev, end: date }));
                if (onEndTimeChange) {
                  onEndTimeChange(formattedDate);
                }
              }}
            />
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {refresh && (
            <button
              className="p-2 border border-gray-300 rounded-md hover:bg-gray-50"
              onClick={getRefreshData}
            >
              <RefreshCw className="h-5 w-5 text-gray-600" />
            </button>
          )}

          <button
            className="py-2 px-4 border border-gray-300 rounded-md hover:bg-gray-50"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </div>

      </div>
    </div>
  );
};

export default TableFilter;
