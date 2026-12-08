import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import moment from 'moment';
import { useIntegrations } from '@/services/integrations/useIntegrations';
import { usePrograms } from '@/services/programs/usePrograms';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import { sharedConstants } from '@/constants';
import {
  ExecutionLogDialog,
  RunHistoryDialog,
  TableFilter,
  useDialog,
} from '@/components/common';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { Typography, AdvancedSelectableDataTable } from '@lm-org/rds';

const RunHistory: React.FC = () => {
  const [config, setConfig] = useState<any>({});
  const [data, setData] = useState<any[]>([]);
  const [dataCollection, setDataCollection] = useState<any[]>([]);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [enums, setEnums] = useState<any[]>([]);
  const [status, setStatus] = useState<string>('all');
  const [searchValue, setSearchValue] = useState<string>('');
  const [showLogDialog, setShowLogDialog] = useState<boolean>(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState<boolean>(false);
  const [selectedElement, setSelectedElement] = useState<any>(null);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const location = useLocation();
  const { getRunHistories, getIntegrations } = useIntegrations();
  const { getEnums } = usePrograms();
  const uiConfigService = useUiConfig();
  const utilsService = useUtils();
  const alert = useSnackbar();
  const prevDataRef: any = useRef(null);

  const pageName = 'runhistory';

  const transformData = (data: any[]) => {
    const transformed = data?.map((item, index) => ({
      ...item,
      rcxProcessLabel: item.rcxProcess || '-',
      id: item._id || `row-${index}`,
      'integrationId.name': item.integrationId?.name || '-',
      'partner.name': item.partner?.name || '-',
      status: item.status || '-',
      succeeded: item.succeeded || '-',
      failed: item.failed || '-',
    })) || [];

    // Sort by startTime in descending order (most recent first)
    return transformed.sort((a, b) => {
      const dateA = new Date(a.startTime || 0).getTime();
      const dateB = new Date(b.startTime || 0).getTime();
      return dateB - dateA;
    });
  };

  const createRunHistoryColumns = (config: any) => {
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
          if (column.name === 'name') {
            columnConfig = { ...columnConfig, flex: 1.5, minWidth: 180, width: 200 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'integrationId.name') {
            columnConfig = { ...columnConfig, flex: 1.5, minWidth: 150, width: 180 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'partner.name') {
            columnConfig = { ...columnConfig, flex: 1.2, minWidth: 140, width: 160 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'status') {
            columnConfig = { ...columnConfig, flex: 1, minWidth: 100, width: 120 };
            return {
              ...columnConfig,
              type: 'status',
              valueFormat: column.valueFormat,
            };
          } else if (column.name === 'startTime' || column.name === 'endTime') {
            columnConfig = { ...columnConfig, flex: 1.2, minWidth: 140, width: 160 };
            return {
              ...columnConfig,
              type: 'date',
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
                if (handlers[action.clickHandler as keyof typeof handlers]) {
                  (handlers[action.clickHandler as keyof typeof handlers] as Function)(row);
                }
              },
              toolTip: action.toolTip,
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

  const handleRowClick = (row: any) => {
    setSelectedRow(row);
  };

  const customStatusRenderer = (status: string) => {
    const statusValue = status || '-';
    
    const getStatusColor = (status: string) => {
      const normalizedStatus = status.toLowerCase().replace(/\s+/g, '');
      
      switch (normalizedStatus) {
        case 'published':
          return {
            color: '#054f31',
            borderColor: '#12b76a'
          };
        case 'revision':
          return {
            color: '#7a2e0e',
            borderColor: '#f79009'
          };
        case 'publishpending':
          return {
            color: '#7a2e0e',
            borderColor: '#f79009'
          };
        case 'paused':
          return {
            color: '#062646',
            borderColor: '#1278df'
          };
        case 'succeeded':
        case 'success':
          return {
            color: '#054f31',
            borderColor: '#12b76a'
          };
        case 'processing':
          return {
            color: '#062646',
            borderColor: '#1278df'
          };
        case 'failed':
          return {
            color: '#7a2e0e',
            borderColor: '#f79009'
          };
        case 'publishfailed':
          return {
            color: '#7a2e0e',
            borderColor: '#f79009'
          };
        default:
          return {
            color: '#062646',
            borderColor: '#1278df'
          };
      }
    };

    const statusColors = getStatusColor(statusValue);
    
    return (
      <span 
        className="status"
        style={{
          color: statusColors.color,
          borderColor: statusColors.borderColor,
          border: `1px solid ${statusColors.borderColor}`,
          borderRadius: '5px',
          fontWeight: '500',
          fontSize: '12px',
          height: '25px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2px 4px',
          width: 'max-content'
        }}
      >
        {statusValue}
      </span>
    );
  };

  const handlers = {
    log: (element: any) => {
      setSelectedElement(element);
      setShowLogDialog(true);
    },
    info: (element: any) => {
      setSelectedElement(element);
      setShowHistoryDialog(true);
    },
    getRefresh: () => { },
  };

  useEffect(() => {
    const initializeComponent = async () => {
      const configData = await uiConfigService.getListViewConfig('runhistory');
      if (configData) {
        configData.filters = utilsService.getPageFilters(pageName);
        setSearchValue(configData.filters?.searchValue || '');
        setConfig(configData);
      }
      await getData();
      handleLocationState();
    };

    initializeComponent();

    return () => {
      if (location.state) {
        window.history.replaceState({}, '');
      }
    };
  }, []);

  const handleLocationState = () => {
    const locationState = location.state as any;
    if (!locationState) return;

    let localStartDate = null;
    let localEndDate = null;
    const filters: any = {};

    if (locationState.statusFilter) {
      const stateStatus = locationState.statusFilter;
      setStatus(stateStatus);
      filters.status = stateStatus;
      setConfig((prev: any) => ({
        ...prev,
        filters: { ...prev.filters, status: stateStatus },
      }));
    }

    if (locationState.dateRange) {
      if (locationState.dateRange.actualStartDate) {
        const stateStartDate = new Date(
          locationState.dateRange.actualStartDate
        ).toISOString();
        localStartDate = stateStartDate;
        setStartDate(stateStartDate);
        filters.startDate = stateStartDate;
        setConfig((prev: any) => ({
          ...prev,
          startDate: stateStartDate,
          filters: { ...prev.filters, startDate: stateStartDate },
        }));
      }

      if (locationState.dateRange.endDate) {
        const stateEndDate = new Date(
          locationState.dateRange.endDate
        ).toISOString();
        localEndDate = stateEndDate;
        setEndDate(stateEndDate);
        filters.endDate = stateEndDate;
        setConfig((prev: any) => ({
          ...prev,
          endDate: stateEndDate,
          filters: { ...prev.filters, endDate: stateEndDate },
        }));
      }
    }

    if (locationState.element && locationState.element.name) {
      filters.runId = locationState.element.name;
      setConfig((prev: any) => ({
        ...prev,
        filters: {
          ...prev.filters,
          runId: locationState.element.name,
        },
        runId: locationState.element.name,
        element: locationState.element,
      }));
    }
    utilsService.setPageFilters(pageName, filters);

    return { localStartDate, localEndDate, filters };
  };

  const getData = async () => {
    await getFilterData();

    const locationState = location.state as any;
    let localDates: any = {
      localStartDate: null,
      localEndDate: null,
      filters: {},
    };

    if (locationState) {
      localDates = handleLocationState();
    }

    await getRunHistoriesData(localDates);
  };

  const getFilterData = async () => {
    const enumQuery = {
      query: JSON.stringify({
        type: 'RCXProcess',
        lang: 'en',
      }),
      select: 'label,value',
    };

    try {
      const enumsData: any = await getEnums(enumQuery);
      setEnums(enumsData);
    } catch (err: any) {
      alert.errorAlert(
        err?.response?.data?.message || sharedConstants.defaultErrorMessage
      );
    }
  };

  const getRunHistoriesData = async (localDates?: any) => {
    const params: any = {
      populate: JSON.stringify([
        { path: 'integrationId', select: 'name' },
        { path: 'partner', select: 'name' },
      ]),
    };

    if (config.queryOptions) {
      const query = config.queryOptions || {};
      if (query.sort) {
        params.sort = JSON.stringify(query.sort);
      }
    }

    try {
      setIsLoading(true);
      const runHistoriesData: any = (await getRunHistories(params)) || [];

      const intParams = {
        populate: JSON.stringify([{ path: 'template', select: 'rcxProcess' }]),
      };
      const integrations: any = (await getIntegrations(intParams)) || [];
      const rcxProcessMap: Record<string, string> = {};
      integrations.forEach((int: any) => {
        rcxProcessMap[int._id] = int.template?.rcxProcess;
      });

      const enhancedData = runHistoriesData.map((data: any) => {
        const enhanced = { ...data };
        enhanced.rcxProcess = rcxProcessMap[data.integrationId?._id];
        if (data.startTime && data.endTime) {
          const durationInSeconds = utilsService.calculateDurationInSeconds(
            data.startTime,
            data.endTime
          );
          
          enhanced.duration = ((value) => {
            let result = '';
            if (value >= 3600) {
              const hours = Math.floor(value / 3600);
              result = hours + 'h ';
              value %= 3600;
            }
            if (value >= 60) {
              const minutes = Math.floor(value / 60);
              result += minutes + 'm ';
              value %= 60;
            }
            if (value) {
              result += Math.floor(value) + 's';
            }
            return result.trim();
          })(durationInSeconds);
        }
        const matchingEnum = enums.find(
          enumItem => enumItem.value === enhanced.rcxProcess
        );
        if (matchingEnum) {
          enhanced.rcxProcessLabel = matchingEnum.label;
        }
        return enhanced;
      });
      setDataCollection(enhancedData);
      setData(enhancedData);

      const locationState = location.state as any;
      let useStartDate = startDate;
      let useEndDate = endDate;

      if (localDates) {
        useStartDate = localDates.localStartDate || startDate;
        useEndDate = localDates.localEndDate || endDate;
      }

      const pageFilters = utilsService.getPageFilters(pageName);
      const combinedFilters = {
        ...config.filters,
        ...pageFilters,
      };

      if (useStartDate && useEndDate) {
        combinedFilters.startDate = useStartDate;
        combinedFilters.endDate = useEndDate;
      }

      if (combinedFilters.status) {
        setStatus(combinedFilters.status);
      }

      if (combinedFilters.searchValue !== undefined) {
        setSearchValue(combinedFilters.searchValue);
      }
    } catch (err: any) {
      alert.errorAlert(
        err?.response?.data?.message || sharedConstants.defaultErrorMessage
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (config && config?.filters && Object.keys(config?.filters)) {
      utilsService.filterListData(
        {
          data: data,
          dataCollection: dataCollection,
          config,
          pageName,
          searchValue,
        },
        setData
      );
    }
  }, [dataCollection, config.filters, config.filterOptions]);

  const formatLabel = (totalMinutes: number): string => {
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
    }
    return '';
  };

  const filterChange = (options: any) => {
    onChange(options);
  };

  const onStartDateChange = (inputValue: string | null) => {
    setStartDate(inputValue);
    setConfig((prev: any) => ({ ...prev, startDate: inputValue }));
  };

  const onEndDateChange = (inputValue: string | null) => {
    setEndDate(inputValue);
    setConfig((prev: any) => ({ ...prev, endDate: inputValue }));
    onChange({ input: startDate, fieldName: 'startDate' });
    onChange({ input: inputValue, fieldName: 'endDate' });
  };

  const onStatusChange = (inputValue: string) => {
    setStatus(inputValue);
    onChange({ input: inputValue, fieldName: 'status' });
  };

  const onInputChange = (inputValue: string) => {
    onChange({ input: inputValue });
  };

  const onSearchValueChange = (options: { input: string }) => {
    setSearchValue(options?.input || '');
    onChange(options);
  };

  const onChange = (options: any, updateData = true) => {
    utilsService.onChange(
      {
        pageName,
        config,
        dataCollection,
        data,
        searchValue,
        startDate,
        endDate,
        status,
      },
      options,
      updateData,
      setData
    );
  };

  const closeLogDialog = () => {
    setShowLogDialog(false);
    setSelectedElement(null);
  };

  const closeHistoryDialog = () => {
    setShowHistoryDialog(false);
    setSelectedElement(null);
  };
  handlers.getRefresh = getRunHistoriesData;

  return (
    <div className="run-history">
      <div className="border-b border-gray-200 flex justify-between items-center bg-[--md-sys-color-surface-container-lowest] min-h-[5.3rem]">
        <div className="p-6">
          <Typography variant="headline-medium" className = "host-text-font-semibold" as="h3">Run History</Typography>
        </div>
      </div>

      <div className="px-6 py-8">
        <div className="bg-[--md-sys-color-surface-container-lowest] border border-gray-200 rounded-[4px]">
          <TableFilter
            config={config}
            onFilterChange={filterChange}
            onStartTimeChange={onStartDateChange}
            onEndTimeChange={onEndDateChange}
            onStatusChange={onStatusChange}
            onInputChange={onInputChange}
            onSearchValueChange={onSearchValueChange}
            statusFilter={status}
            tableData={data}
            handlers={handlers}
            searchValue={searchValue}
            startDate={startDate}
            endDate={endDate}
            pageName={pageName}
          />

          <div className="">
            {!isLoading && config && (
              <AdvancedSelectableDataTable
                title="Run History"
                description="View and manage execution history"
                rows={transformData(data)}
                columns={createRunHistoryColumns(config)}
                checkboxSelection={false}
                selectedRow={selectedRow?.id}
                onRowClick={handleRowClick}
                showColumnFilters={false}
                showFilters={false}
                showPagination={true}
                pageSizeOptions={[5, 10, 20]}
                paginationModel={{ page: 0, pageSize: 10 }}
                getRowClassName={(params) => {
                  let className = '';
                  if (selectedRow && selectedRow.id === params.row.id) {
                    className += 'bg-blue-50 ';
                  }
                  return className.trim();
                }}
                rowHeight={64}
                className="rounded-lg advanced-selectable-datatable"
                autoHeight={false}
                iconSize="large"
                customStatusRenderer={customStatusRenderer}
              />
            )}
          </div>
        </div>
      </div>

      {showLogDialog && selectedElement && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <ExecutionLogDialog data={selectedElement} onClose={closeLogDialog} />
        </div>
      )}

      {showHistoryDialog && selectedElement && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <RunHistoryDialog
            data={selectedElement}
            onClose={closeHistoryDialog}
          />
        </div>
      )}
    </div>
  );
};

export default RunHistory;
