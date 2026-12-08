import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import moment from 'moment';
import IntegrationOperationsChart from './IntegrationOperationsChart';
import { sharedConstants } from '../../constants';
import StatusCards from './StatusCards';
import { useIntegrations } from '@/services/integrations/useIntegrations';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import { ChartNoAxesColumn, List } from 'lucide-react';
import { ButtonGroup, Button, Typography, AdvancedSelectableDataTable } from '@lm-org/rds';
import { useService } from '@/services/service';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { useDynamicPipe } from '@/services/dynamic-pipe/useDynamicPipe';

const Dashboard: React.FC = () => {
  const navigate = useAppNavigate();
  const { errorAlert } = useSnackbar();
  const { getRunHistories } = useIntegrations();
  const { getListViewConfig } = useUiConfig();
  const {
    getFilters,
    setFilters,
    resetPageFilters,
    calculateDurationInSeconds,
  } = useUtils();
  const { getComponentView, setComponentView } = useService();
  const dynamicPipe = useDynamicPipe();

  const isMountedRef = useRef(true);
  const isInitializedRef = useRef(false);
  const durationOptions = [
    { label: 'Last 24 Hours', value: 'day' },
    { label: 'Last 7 Days', value: 'week' },
    { label: 'Last 1 Month', value: 'month' },
  ];

  const ViewOptions = [
    {
      value: 'table',
      label: <List aria-label="Table view" />,
    },
    {
      value: 'chart',
      label: <ChartNoAxesColumn aria-label="Chart view" />,
    },
  ];

  const [viewStyle, setViewStyle] = useState<'table' | 'chart'>('table');
  const [filterDuration, setFilterDuration] = useState<string>('day');
  const [failedData, setFailedData] = useState<any[]>([]);
  const [succeededData, setSucceededData] = useState<any[]>([]);
  const [totalCurrData, setTotalCurrData] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [runsCount, setRunsCount] = useState({
    failed: { prev: 0, curr: 0 },
    succeeded: { prev: 0, curr: 0 },
  });
  const [integrationsCount, setIntegrationsCount] = useState({
    failed: { prev: 0, curr: 0 },
    succeeded: { prev: 0, curr: 0 },
  });
  const [dateRange, setDateRange] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);

  const timeMap = {
    day: 86400000 * 2,
    week: 86400000 * 14,
    month: 86400000 * 60,
  };

  useEffect(() => {
    if (!isInitializedRef.current) {
      try {
        const initialViewStyle = getComponentView('dashboardTableView')
          ? 'table'
          : 'chart';
        const initialFilterDuration = getFilters() || 'day';

        setViewStyle(initialViewStyle);
        setFilterDuration(initialFilterDuration);
        isInitializedRef.current = true;
      } catch (error) {
        console.error('Error initializing component state:', error);
        isInitializedRef.current = true;
      }
    }
  }, []);

  const isCurrPeriodData = useCallback(
    (currentDate: Date, data: any) => {
      return moment(data.startTime).isAfter(
        moment(currentDate)
          .subtract(
            timeMap[filterDuration as keyof typeof timeMap] / 2,
            'milliseconds'
          )
          .startOf('day')
      );
    },
    [filterDuration, timeMap]
  );

  const getData = useCallback(async () => {
    if (isLoading || !isMountedRef.current) return;

    setIsLoading(true);

    try {
      const currentDate = new Date();
      const newDateRange = {
        startDate:
          currentDate.getTime() -
          timeMap[filterDuration as keyof typeof timeMap],
        actualStartDate:
          currentDate.getTime() -
          timeMap[filterDuration as keyof typeof timeMap] / 2,
        endDate: currentDate.getTime(),
      };

      if (filterDuration !== 'day') {
        newDateRange.startDate = moment(new Date(newDateRange.startDate))
          .startOf('day')
          .valueOf();
        newDateRange.actualStartDate = moment(
          new Date(newDateRange.actualStartDate)
        )
          .startOf('day')
          .valueOf();
        newDateRange.endDate = moment(new Date(newDateRange.endDate))
          .endOf('day')
          .valueOf();
      }

      const params: any = {
        query: JSON.stringify({
          startTime: {
            $gte: new Date(newDateRange.startDate).toISOString(),
            $lte: new Date(newDateRange.endDate).toISOString(),
          },
        }),
        populate: JSON.stringify([{ path: 'integrationId', select: 'name' }]),
        sort: JSON.stringify({ _id: -1 }),
      };

      const fetchedTotalData: any = (await getRunHistories(params)) || [];

      const newRunsCount = {
        failed: { prev: 0, curr: 0 },
        succeeded: { prev: 0, curr: 0 },
      };

      const failedIntegrations: any = { prev: {}, curr: {} };
      const succeededIntegrations: any = { prev: {}, curr: {} };
      let processingCount = 0;

      const newTotalCurrData: any[] = [];
      const newFailedData: any[] = [];
      const newSucceededData: any[] = [];

      fetchedTotalData.forEach((data: any) => {
        const integrationId = data.integrationId?._id || data.integrationId;

        if (data.startTime && data.endTime) {
          data.duration = calculateDurationInSeconds(
            data.startTime,
            data.endTime
          );
        }

        const isCurrentData = isCurrPeriodData(currentDate, data);

        if (isCurrentData) {
          newTotalCurrData.push(data);
        }

        if (data.status === 'Failed') {
          if (!isCurrentData) {
            newRunsCount.failed.prev += 1;
            if (!failedIntegrations.prev[integrationId]) {
              failedIntegrations.prev[integrationId] = true;
            }
          } else {
            newRunsCount.failed.curr += 1;
            if (newRunsCount.failed.curr <= 5) {
              newFailedData.push(data);
            }
            if (!failedIntegrations.curr[integrationId]) {
              failedIntegrations.curr[integrationId] = true;
            }
          }
        } else {
          if (!isCurrentData && data.status === 'Succeeded') {
            newRunsCount.succeeded.prev += 1;
            if (!succeededIntegrations.prev[integrationId]) {
              succeededIntegrations.prev[integrationId] = true;
            }
          } else {
            if (data.status === 'Processing') {
              processingCount += 1;
            }
            if (data.status === 'Succeeded') {
              newRunsCount.succeeded.curr += 1;
              if (!succeededIntegrations.curr[integrationId]) {
                succeededIntegrations.curr[integrationId] = true;
              }
            }
            if (newRunsCount.succeeded.curr + processingCount <= 5) {
              newSucceededData.push(data);
            }
          }
        }
      });

      setTotalCurrData(newTotalCurrData);
      setFailedData(newFailedData);
      setSucceededData(newSucceededData);
      setRunsCount(newRunsCount);
      setDateRange(newDateRange);

      const counts = {
        failed: {
          prev: Object.keys(failedIntegrations.prev).length || 0,
          curr: Object.keys(failedIntegrations.curr).length || 0,
        },
        succeeded: {
          prev: Object.keys(succeededIntegrations.prev).length || 0,
          curr: Object.keys(succeededIntegrations.curr).length || 0,
        },
      };
      setIntegrationsCount(counts);
    } catch (error: any) {
      if (isMountedRef.current) {
        errorAlert(
          error.errorMessage ||
          error?.response?.data?.message ||
          sharedConstants.defaultErrorMessage
        );
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [
    filterDuration,
    timeMap,
    getRunHistories,
    calculateDurationInSeconds,
    isCurrPeriodData,
    errorAlert,
    isLoading,
  ]);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const dashboardConfig = await getListViewConfig('dashboard');
        if (dashboardConfig) {
          setConfig(dashboardConfig);
        }
      } catch (error) {
        console.error('Error loading dashboard config:', error);
      }
    };

    loadConfig();
  }, []);

  useEffect(() => {
    if (config && isInitializedRef.current && !isLoading) {
      getData();
    }
  }, [config, filterDuration]);

  const handlers = {
    gotoRunHistory: (element: any) => {
      const state = {
        element: { name: element?.runId, id: element?._id },
        filterDuration,
        statusFilter: element.status,
      };
      resetPageFilters('run-history');
      navigate('/run-history', { state });
    },
  };

  const transformData = (data: any[]) => {
    return data?.map((item, index) => {
      const formattedDuration = item.duration ? dynamicPipe.pipes.duration(item.duration) : '-';

      return {
        ...item,
        id: item._id || `row-${index}`,
        'integrationId.name': item.integrationId?.name || '-',
        runId: item.runId || '-',
        status: item.status || '-',
        startTime: item.startTime || '-',
        endTime: item.endTime || '-',
        duration: formattedDuration,
      };
    }) || [];
  };

  const createDashboardColumns = (config: any) => {
    if (!config?.data) return [];

    return config.data.map((column: any) => {
      let columnConfig: any = {
        name: column.name,
        label: column.label,
        flex: 0,
        minWidth: 100,
        width: 150,
      };

      if (column.name === 'runId') {
        columnConfig = {
          ...columnConfig,
          flex: 1,
          minWidth: 120,
          width: 150,
          clickable: true,
          type: 'routerLink' as const,
          linkPath: '/feedx/run-history',
        };
      } else if (column.name === 'integrationId.name') {
        columnConfig = {
          ...columnConfig,
          flex: 1.5,
          minWidth: 150,
          width: 200,
          type: 'string' as const,
        };
      } else if (column.name === 'status') {
        columnConfig = {
          ...columnConfig,
          flex: 0.8,
          minWidth: 100,
          width: 110,
          type: 'status' as const,
        };
      } else if (column.name === 'startTime' || column.name === 'endTime') {
        columnConfig = {
          ...columnConfig,
          flex: 1.2,
          minWidth: 140,
          width: 160,
          type: 'date' as const,
        };
      } else if (column.name === 'duration') {
        columnConfig = {
          ...columnConfig,
          flex: 1,
          minWidth: 100,
          width: 120,
          type: 'string' as const,
        };
      }

      return columnConfig;
    });
  };

  const handleRowClick = (params: any) => {
    setSelectedRow(params);
    if (params.row) {
      handlers.gotoRunHistory(params.row);
    }
  };

  const handleNavigate = (path: string, row?: any) => {
    let targetRow = row;

    const allData = [...failedData, ...succeededData];
    targetRow = allData.find((item: any) => item.runId === path);
    const rowId = targetRow?._id || targetRow?.id || '';
    
    const finalPath = '/feedx/run-history';

    if (!targetRow) {
      console.error('No row found for navigation:', { path, row, targetRow });
      return;
    }

    const state = {
      element: targetRow ? { name: targetRow?.runId, id: targetRow?._id } : null,
      filterDuration,
      statusFilter: targetRow?.status,
    };

    resetPageFilters('run-history');
    navigate(finalPath, { state });
  };

  const customStatusRenderer = (status: string) => {
    const statusValue = status || '-';

    const getStatusColor = (status: string) => {
      const normalizedStatus = status.toLowerCase().replace(/\s+/g, '');

      switch (normalizedStatus) {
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
        className="inline-flex items-center px-3 py-1 text-xs font-semibold border"
        style={{
          color: statusColors.color,
          borderColor: statusColors.borderColor,
          borderRadius: '4px',
          fontWeight: '600',
          letterSpacing: '0.025em',
          borderWidth: '1px',
          borderStyle: 'solid'
        }}
      >
        {statusValue}
      </span>
    );
  };

  const viewAll = useCallback(
    (status: string) => {
      const state: any = {
        statusFilter: status,
        dateRange,
        filterDuration,
      };
      resetPageFilters('run-history');
      navigate('/run-history', { state });
    },
    [dateRange, filterDuration, resetPageFilters, navigate]
  );

  const viewData = useCallback(
    (isTable: boolean) => {
      setComponentView('dashboardTableView', isTable);
      setViewStyle(isTable ? 'table' : 'chart');
    },
    [setComponentView]
  );

  const daysFilter = useCallback(
    (value: string) => {
      setFilters(value);
      setFilterDuration(value);
    },
    [setFilters]
  );

  const handleDurationChange = useCallback(
    (val: any) => {
      daysFilter(val);
    },
    [daysFilter]
  );

  const handleViewChange = useCallback(
    (val: any) => {
      viewData(val === 'table');
    },
    [viewData]
  );

  return (
    <>
      <div className="border-b border-gray-200 bg-[--md-sys-color-surface-container-lowest] min-h-[5.3rem] flex items-center">
        <div className="px-6 py-6">
          <Typography variant="headline-medium" className = "host-text-font-semibold" as="h3">Dashboard</Typography>
        </div>
      </div>

      <div className="px-6 py-8">
        <div className="bg-white rounded-[4px] border border-gray-200">
          <ButtonGroup
            className="py-4 px-5 btn-group"
            variant="outlined"
            options={durationOptions}
            value={filterDuration}
            onChange={handleDurationChange}
          />

          <StatusCards
            runsCount={runsCount}
            integrationsCount={integrationsCount}
            dateRange={dateRange}
            filterDuration={filterDuration}
          />

          <div className="border-t border-b border-gray-200 p-4 flex justify-between items-center bg-[--md-sys-color-surface]">
            <Typography variant="title-medium" as="h4" className="typography-title-medium-text">Recent Operations</Typography>

            <div className="flex space-x-2 px-2">
              <ButtonGroup 
                className="btn-group"
                value={viewStyle}
                onChange={handleViewChange}
                variant="outlined"
                options={ViewOptions}
              />
            </div>
          </div>

          {viewStyle === 'table' ? (
            <div className="p-6 space-y-6">
              {/* Failed Operations Table */}
              <div className="rounded-md border border-gray-200">
                <div className="px-6 py-4 flex justify-between items-center">
                  <Typography variant="title-medium" as="h4" className="host-title-large text-slate-600">Failed</Typography>
                  <Button className="host-body-medium underline" variant="text" onClick={() => viewAll('Failed')}>
                    View All
                  </Button>
                </div>
                {config && failedData.length > 0 && !isLoading && (
                  <AdvancedSelectableDataTable
                    rows={transformData(failedData)}
                    columns={createDashboardColumns(config)}
                    checkboxSelection={false}
                    selectedRow={selectedRow?.id}
                    onRowClick={handleRowClick}
                    showColumnFilters={false}
                    showFilters={false}
                    showPagination={false}
                    getRowClassName={(params) => {
                      let className = '';
                      if (selectedRow && selectedRow.id === params.row.id) {
                        className += 'bg-blue-50 ';
                      }
                      return className.trim();
                    }}
                    rowHeight={64}
                    className="advanced-selectable-datatable"
                    autoHeight={false}
                    iconSize="large"
                    onNavigate={handleNavigate}
                    customStatusRenderer={customStatusRenderer}
                    hideRowSelectionCSS={false}
                  />
                )}
              </div>

              {/* Processing and Succeeded Operations Table */}
              <div className="rounded-md border border-gray-200">
                <div className="px-6 py-4 flex justify-between items-center">
                  <Typography variant="title-medium" as="h4" className="host-title-large text-slate-600">Processing and Succeeded</Typography>
                  <Button className="host-body-medium underline" variant="text" onClick={() => viewAll('Succeeded')}>
                    View All
                  </Button>
                </div>
                {config && succeededData.length > 0 && !isLoading && (
                  <AdvancedSelectableDataTable
                    rows={transformData(succeededData)}
                    columns={createDashboardColumns(config)}
                    checkboxSelection={false}
                    selectedRow={selectedRow?.id}
                    onRowClick={handleRowClick}
                    showColumnFilters={false}
                    showFilters={false}
                    showPagination={false}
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
                    onNavigate={handleNavigate}
                    customStatusRenderer={customStatusRenderer}
                    hideRowSelectionCSS={false}
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="p-6">
              {!isLoading && (
                <IntegrationOperationsChart
                  totalData={totalCurrData}
                  filterDuration={filterDuration}
                />
              )}
            </div>
          )}

          {isLoading && (
            <div className="flex justify-center items-center p-8">
              <div className="text-[--md-sys-color-on-surface]">Loading...</div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Dashboard;
