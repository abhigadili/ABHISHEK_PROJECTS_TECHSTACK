import React, { useState, useEffect } from 'react';
import { StatusFilter } from '../StatusFilter';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import { RotateCw, Search } from 'lucide-react';
import { Button, TextField, Select, DateRangePicker } from '@lm-org/rds';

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
  onSearchValueChange,
}) => {
  const [cfgOpt, setCfgOpt] = useState<any>({});
  const [refresh, setRefresh] = useState(false);
  const [currentSearchValue, setCurrentSearchValue] = useState(searchValue);
  const [dateRange, setDateRange] = useState({
    start: startDate && startDate !== '' ? new Date(startDate) : null,
    end: endDate && endDate !== '' ? new Date(endDate) : null,
  });
  const [integrationNameOptions, setIntegrationNameOptions] = useState<
    Option[]
  >([]);
  const [runIdOptions, setRunIdOptions] = useState<Option[]>([]);
  const [partnerNameOptions, setPartnerNameOptions] = useState<Option[]>([]);
  const [currentStatusFilter, setCurrentStatusFilter] = useState(statusFilter);

  const [selectedValues, setSelectedValues] = useState<any>({});

  const { getListViewConfig } = useUiConfig();
  const utilsService = useUtils();
  // Initialize component

  useEffect(() => {
    setCurrentSearchValue(searchValue);
  }, [searchValue]);

  useEffect(() => {
    const initializeComponent = async () => {
      const configData = await getListViewConfig('runhistory');
      if (configData) {
        setCfgOpt(configData?.filterOptions || {});
        setRefresh(configData?.refresh ?? false);
      }
    };
    initializeComponent();
  }, []);

  useEffect(() => {
    getDropDownOptions(tableData);
    setCfgOpt(config?.filterOptions);

    if (config?.filters) {
      const newSelectedValues: any = {};
      Object.entries(cfgOpt || {}).forEach(([key, item]: [string, any]) => {
        const fieldName = item.field;
        const filters = config.filters[fieldName] || [];
        const filterArray = Array.isArray(filters) ? filters : [filters];

        const selectedIds = (config[item.label] || [])
          .filter((option: any) => {
            if (Array.isArray(filterArray)) {
              return filterArray.includes(option.name);
            }
            return filterArray === option.name;
          })
          .map((option: any) => option.id);

        newSelectedValues[fieldName] = selectedIds;
      });
      setSelectedValues(newSelectedValues);
      
      if (config.filters.startDate || config.filters.endDate) {
        setDateRange({
          start: config.filters.startDate ? new Date(config.filters.startDate) : null,
          end: config.filters.endDate ? new Date(config.filters.endDate) : null
        });
      }
    }
  }, [tableData, config, cfgOpt]);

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
      start: startDate && startDate !== '' ? new Date(startDate) : null,
      end: endDate && endDate !== '' ? new Date(endDate) : null,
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
          id: item._id,
        };
        newRunIdOptions.push(runIdObj);
      }

      if (item.integrationId) {
        const integrationNameArray = newIntegrationNameOptions.map(
          obj => obj.name
        );
        const uniqueIntegrationNameSet = new Set(integrationNameArray);
        const uniqueIntegrationNameArray = Array.from(uniqueIntegrationNameSet);

        if (!uniqueIntegrationNameArray.includes(item.integrationId.name)) {
          newIntegrationNameOptions.push({
            name: item.integrationId.name,
            id: item.integrationId._id,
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
            id: item.partner._id,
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

  const handleFilterChange = (fieldName: string, selectedIds: any[]) => {
    setSelectedValues((prev: any) => ({
      ...prev,
      [fieldName]: selectedIds,
    }));

    const foundEntry = Object.entries(cfgOpt || {}).find(
      ([_, item]: [string, any]) => item.field === fieldName
    );
    const fieldLabel = foundEntry ? (foundEntry[1] as any).label : null;

    const selectedOptions = fieldLabel
      ? (config[fieldLabel] || []).filter((option: any) =>
        selectedIds.includes(option.id)
      )
      : [];

    if (onFilterChange) {
      onFilterChange({ fieldName, input: selectedOptions });
    }
  };

  const getFormattedDate = (dateValue: Date | null, isEndDate = false): string | null => {
    if (dateValue) {
      const date = new Date(dateValue.getTime());
      if (isEndDate) {
        date.setHours(23, 59, 59, 999);
      } else {
        date.setHours(0, 0, 0, 0);
      }
      
      return date.toISOString();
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
    setDateRange({ start: null, end: null });
    setSelectedValues({});
    setCurrentSearchValue('');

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

  return (
    <div className="border-b border-gray-200">
      {/* Search Section */}
      <div className="grid grid-cols-12 items-center justify-between p-4 gap-4 w-full">
        <div className="col-span-12 sm:col-span-full md:col-span-6 lg:col-span-9">
          <StatusFilter
            statusFilter={currentStatusFilter}
            onFilterChange={handleStatusChange}
          />
        </div>
        <div className="col-span-12 md:col-span-6 lg:col-span-3">
          <TextField
            type="text"
            id="runHistorySearch"
            label=""
            placeholder="Search by Integration Name or Run Id"
            onChange={e => handleSearchValueChange({ input: e.target.value })}
            value={currentSearchValue}
            prefix={<Search className="h-5 w-5 text-gray-400" />}
          />
        </div>
      </div>

      <div className="grid grid-cols-12 items-stretch px-8 py-5 gap-4 w-full border-t border-gray-200">
        <div className="col-span-12 md:col-span-9 lg:col-span-9">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 lg:gap-3">
            {cfgOpt &&
              Object.entries(cfgOpt || {}).map(
                ([key, value]: [string, any]) => (
                  <div key={key}>
                    <Select
                      id={value.field}
                      label={value.label}
                      multiple
                      searchable
                      placeholder={value.placeholder || `Select ${value.label}`}
                      options={(config[value.label] || []).map(
                        (option: any) => ({
                          value: option.id || '',
                          label: option.name || '',
                        })
                      )}
                      value={selectedValues[value.field] || []}
                      onChange={(selectedIds: any) => {
                        handleFilterChange(value.field, selectedIds);
                      }}
                    />
                  </div>
                )
              )}

            <div>
              <DateRangePicker
                label="Enter a Date Range"
                value={[dateRange.start || null, dateRange.end || null]}
                className='table-filter-date-range-picker'
                onChange={(date: any) => {
                  if (date.length === 2) {
                    
                    const startDate = date[0];
                    const formattedStartDate = startDate ? getFormattedDate(startDate) : null;
                    setDateRange(prev => ({ ...prev, start: startDate }));

                    const endDate = date[1];
                    const formattedEndDate = endDate ? getFormattedDate(endDate, true) : null;
                    setDateRange(prev => ({ ...prev, end: endDate }));
                    
                    if (onStartTimeChange) {
                      onStartTimeChange(formattedStartDate);
                    }
                    
                    if (onEndTimeChange) {
                      onEndTimeChange(formattedEndDate);
                    }
                  }

                }}
              />
            </div>
          </div>
        </div>

        <div className="col-span-12 md:col-span-3 lg:col-span-3 flex items-center justify-end space-x-2 md:pt-6">
          {refresh && (
            <Button
              variant="outlined"
              size="icon"
              iconShape="square"
              iconVariant="outlined"
              onClick={getRefreshData}
              aria-label="Refresh"
              className="flex-shrink-0"
            >
              <RotateCw className="h-4 w-4" />
            </Button>
          )}
          <Button variant="outlined" onClick={resetFilters}>
            Reset Filters
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TableFilter;
