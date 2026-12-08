import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import moment from 'moment';
import { useIntegrations } from '@/services/integrations/useIntegrations';
import { usePrograms } from '@/services/programs/usePrograms';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import { sharedConstants } from '@/constants';
import { DynamicTable, ExecutionLogDialog, RunHistoryDialog, TableFilter, useDialog } from '@/components/common';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';

const RunHistory: React.FC = () => {
  const [config, setConfig] = useState<any>({});
  const [data, setData] = useState<any[]>([]);
  const [dataCollection, setDataCollection] = useState<any[]>([]);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [element, setElement] = useState<any>(null);
  const [enums, setEnums] = useState<any[]>([]);
  const [status, setStatus] = useState<string>('all');
  const [searchValue, setSearchValue] = useState<string>('');
  const [showLogDialog, setShowLogDialog] = useState<boolean>(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState<boolean>(false);
  const [selectedElement, setSelectedElement] = useState<any>(null);
  const location = useLocation();
  const { getRunHistories, getIntegrations } = useIntegrations();
  const { getEnums } = usePrograms();
  const uiConfigService = useUiConfig();
  const utilsService = useUtils();
  const alert = useSnackbar();

  const pageName = 'runhistory';

  // Handlers for table actions
  const handlers = {
    log: (element: any) => {
      setSelectedElement(element);
      setShowLogDialog(true);
    },
    info: (element: any) => {
      setSelectedElement(element);
      setShowHistoryDialog(true);
    },
    getRefresh: () => { }
  };

  useEffect(() => {
    const initializeComponent = async () => {
      const configData = await uiConfigService.getListViewConfig('runhistory');
      if (configData) {
        configData.filters = configData.filters || {};
        setConfig(configData);
      }

      handleLocationState();

      await getData();
    };

    initializeComponent();

    // Clean up location state
    return () => {
      if (location.state) {
        window.history.replaceState({}, '');
      }
    };
  }, []);

  const handleLocationState = () => {
    const locationState = location.state as any;
    if (!locationState) return;

    if (locationState.statusFilter) {
      const stateStatus = locationState.statusFilter;
      setStatus(stateStatus);
      setConfig((prev: any) => ({
        ...prev,
        filters: { ...prev.filters, status: stateStatus }
      }));
    }

    if (locationState.dateRange) {
      if (locationState.dateRange.actualStartDate) {
        const stateStartDate = new Date(locationState.dateRange.actualStartDate).toISOString();
        setStartDate(stateStartDate);
        setConfig((prev: any) => ({
          ...prev,
          startDate: moment(stateStartDate).startOf('day'),
          filters: { ...prev.filters, startDate: stateStartDate }
        }));
      }

      if (locationState.dateRange.endDate) {
        const stateEndDate = new Date(locationState.dateRange.endDate).toISOString();
        setEndDate(stateEndDate);
        setConfig((prev: any) => ({
          ...prev,
          endDate: moment(stateEndDate).endOf('day'),
          filters: { ...prev.filters, endDate: stateEndDate }
        }));
      }
    }

    if (locationState.element && locationState.element.name) {
      setElement(locationState.element);
      setConfig((prev: any) => ({
        ...prev,
        filters: {
          ...prev.filters,
          runId: locationState.element.name
        },
        runId: locationState.element.name,
        element: locationState.element
      }));
    }

    const filters: any = {};
    if (locationState.statusFilter) filters.status = locationState.statusFilter;
    if (locationState.dateRange?.actualStartDate) filters.startDate = new Date(locationState.dateRange.actualStartDate).toISOString();
    if (locationState.dateRange?.endDate) filters.endDate = new Date(locationState.dateRange.endDate).toISOString();
    if (locationState.element?.name) filters.runId = locationState.element.name;

    utilsService.setPageFilters(pageName, filters);
  };

  const getData = async () => {
    await getFilterData();
    await getRunHistoriesData();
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
      alert.errorAlert(err?.errorMessage || sharedConstants.defaultErrorMessage);
    }
  };

  const getRunHistoriesData = async () => {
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
      // Get run histories data
      const runHistoriesData: any = await getRunHistories(params) || [];
      setDataCollection(runHistoriesData);
      setData(runHistoriesData);

      // Get integrations to map RCX processes
      const intParams = {
        populate: JSON.stringify([{ path: 'template', select: 'rcxProcess' }]),
      };
      const integrations: any = await getIntegrations(intParams) || [];
      const rcxProcessMap: Record<string, string> = {};
      integrations.forEach((int: any) => {
        rcxProcessMap[int._id] = int.template?.rcxProcess;
      });

      // Enhance data with RCX process and duration
      const enhancedData = runHistoriesData.map((data: any) => {
        const enhanced = { ...data };
        enhanced.rcxProcess = rcxProcessMap[data.integrationId?._id];
        if (data.startTime && data.endTime) {
          enhanced.duration = utilsService.calculateDurationInSeconds(
            data.startTime,
            data.endTime,
          );
        }
        // Add RCX process label
        const matchingEnum = enums.find(
          (enumItem) => enumItem.value === enhanced.rcxProcess,
        );
        if (matchingEnum) {
          enhanced.rcxProcessLabel = matchingEnum.label;
        }
        return enhanced;
      });

      setDataCollection(enhancedData);

      // Apply filters 
      const locationState = location.state as any;
      const filters: any = {};

      // Apply specific filters from state
      if (locationState?.element?.name) {
        filters.runId = locationState.element.name;
      }
      if (locationState?.statusFilter) {
        filters.status = locationState.statusFilter;
      }

      // Apply date range filters
      if (startDate && endDate) {
        filters.startDate = moment(startDate).startOf('day').toISOString();
        filters.endDate = moment(endDate).endOf('day').toISOString();
      }

      // Apply filters using utilsService
      const filteredData = utilsService.filterData(enhancedData, {
        ...config,
        filters: { ...config.filters, ...filters }
      });

      setData(filteredData);

      // Save the filters to persist them
      if (locationState) {
        const pageFilters: any = {};
        if (filters.runId) pageFilters.runId = filters.runId;
        if (filters.status) pageFilters.status = filters.status;
        if (startDate) pageFilters.startDate = startDate;
        if (endDate) pageFilters.endDate = endDate;

        utilsService.setPageFilters(pageName, pageFilters);
      }
    } catch (err: any) {
      alert.errorAlert(err?.errorMessage || sharedConstants.defaultErrorMessage);
    }
  };

  const formatLabel = (totalMinutes: number): string => {
    if (totalMinutes) {
      if (totalMinutes > 60) {
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        return `${hours} hr ${minutes} min`;
      } else {
        return totalMinutes === 60 ? `${totalMinutes} hr` : `${totalMinutes} min`;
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
    utilsService.onChange({
      pageName,
      config,
      dataCollection,
      data,
      searchValue,
      startDate,
      endDate,
      status
    }, options, updateData, setData);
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
    <div className="run-history bg-gray-50">
      <div className="border-b border-gray-200 bg-white">
        <div className="px-6 py-6">
          <h1 className="text-2xl font-semibold text-gray-900">Run History</h1>
        </div>
      </div>

      <div className="p-6 bg-gray-50">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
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

          <div className="p-4">
            {config && (
              <DynamicTable
                config={config}
                data={data}
                handlers={handlers}
              />
            )}
          </div>
        </div>
      </div>

      {/* Execution Log Dialog */}
      {showLogDialog && selectedElement && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <ExecutionLogDialog
            data={selectedElement}
            onClose={closeLogDialog}
          />
        </div>
      )}

      {/* Run History Details Dialog */}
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
