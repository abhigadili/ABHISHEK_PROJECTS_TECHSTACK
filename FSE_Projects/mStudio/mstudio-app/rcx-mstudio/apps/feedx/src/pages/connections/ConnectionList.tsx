import React, { useState, useEffect } from 'react';
import { announce } from '@react-aria/live-announcer';
import Card from '@mui/material/Card';

import IntegrationList from '../integration/IntegrationList';
import { AdvancedSelectableDataTable } from '@lm-org/rds';
import { sharedConstants } from '@/constants/shared-constants';
import { useConnectionUtils } from '@/services/connection-utils/useConnectionUtils';
import { useUtils } from '@/services/utils/useUtils';
import { useIntegrations } from '@/services/integrations/useIntegrations';
import { useIntegrationUtils } from '@/services/IntegrationUtilsService/IntegrationUtilsService';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { Typography } from '@lm-org/rds';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import _ from 'lodash';

interface ConnectionListProps {
  config: any;
  data: any[];
  handler: any;
  requiredData?: any;
  isLoading?: boolean;
}

const ConnectionList: React.FC<ConnectionListProps> = ({
  config,
  data,
  handler,
  requiredData = {},
  isLoading = false,
}) => {
  const [secondaryData, setSecondaryData] = useState<any[]>([]);
  const [localRequiredData, setLocalRequiredData] = useState(requiredData);
  const [selectedRow, setSelectedRow] = useState<any>(null);

  const integrationUtils = useIntegrationUtils();
  const utilService = useUtils();
  const integrationsService = useIntegrations();
  const alertService = useSnackbar();
  const connectionUtils = useConnectionUtils();
  const navigate = useAppNavigate();

  const transformData = (data: any[]) => {
    const transformed = data?.map((item, index) => ({
      ...item,
      id: item._id || `row-${index}`,
      lastUpdatedBy: item.updatedBy?.login,
      lastUpdatedAt: item.updatedAt,
      'partner.name': item.partner?.name || '-',
      tested: item.tested === true ? 'Valid' : item.tested === false ? 'Invalid' : item.tested || '-',
    })) || [];
    
    // Sort by updatedAt in descending order (most recent first)
    return transformed.sort((a, b) => {
      const dateA = new Date(a.updatedAt).getTime();
      const dateB = new Date(b.updatedAt).getTime();
      return dateB - dateA;
    });
  };

  const createConnectionColumns = (config: any) => {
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
            columnConfig = { ...columnConfig, flex: 2, minWidth: 200, width: 250 };
            return {
              ...columnConfig,
              type: 'routerLink',
              linkPath: '/feedx/connections/detail/{id}',
              clickable: true,
            };
          } else if (column.name === 'description') {
            columnConfig = { ...columnConfig, flex: 1.5, minWidth: 150, width: 200 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'connectionType') {
            columnConfig = { ...columnConfig, flex: 1, minWidth: 120, width: 150 };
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
          } else if (column.name === 'tested') {
            columnConfig = { ...columnConfig, flex: 1, minWidth: 100, width: 120 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'lastTestedAt') {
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
        case 'nameWithTS':
          columnConfig = { ...columnConfig, flex: 1.5, minWidth: 180, width: 200 };
          return {
            ...columnConfig,
            type: 'TextWithLabel',
            name: column.name === 'updatedBy.login' ? 'lastUpdatedBy' : column.name,
            timestampField: column.subField === 'updatedAt' ? 'lastUpdatedAt' : column.subField,
          };
        case 'actions':
          return {
            ...columnConfig,
            type: 'actions',
            flex: 0,
            width: 180,
            minWidth: 180,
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
              permissionCond: action.permissionCond ? 
                (row: any) => utilService.checkPerms(action.permissionCond) : undefined,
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

  useEffect(() => {
    setLocalRequiredData(requiredData);
  }, [requiredData]);

  useEffect(() => {
    if (data?.length) {
      const sortedData = transformData(data);
      const firstRow = sortedData[0];
      
      // Always select the first row when data changes to ensure consistent behavior
      // This handles: filtering, clearing filters, refreshing, etc.
      setLocalRequiredData({ selectedRow: firstRow });
      setSelectedRow(firstRow);
      populateIntegrationsWithRow(firstRow);
    } else {
      // If no data, clear selection
      setLocalRequiredData({ selectedRow: null });
      setSelectedRow(null);
      setSecondaryData([]);
    }
  }, [data]);

  const announceSortChange = (sortState: any) => {
    if (sortState.direction) {
      announce(`Sorted ${sortState.direction}ending`);
    } else {
      announce('Sorting cleared');
    }
  };

  function resetSelection(newData: any) {
    if (newData && newData.length > 0) {
      const sortedData = transformData(newData);
      const firstRow = sortedData[0];
      setLocalRequiredData((prev: any) => ({
        ...prev,
        selectedRow: firstRow,
      }));
    } else {
      setLocalRequiredData((prev: any) => ({
        ...prev,
        selectedRow: {},
      }));
    }
  }

  function edit(row: any) {
    connectionUtils.edit(row);
  }

  function deleteHandler(row: any): void {
    handler.delete(row);
  }

  function test(row: any): void {
    handler.test(row);
  }

  async function populateIntegrations() {
    if (!utilService.checkPerms({ FX_Integration: ['read'] })) {
      return;
    }

    // Use selectedRow state directly instead of localRequiredData.selectedRow
    // This ensures we always use the most up-to-date selected row after actions
    const rowToUse = selectedRow || localRequiredData?.selectedRow;
    if (rowToUse && rowToUse._id) {
      await populateIntegrationsWithRow(rowToUse);
    } else {
      setSecondaryData([]);
    }
  }

  async function confirmationWithData(...args: any) {
    await integrationUtils.confirmationWithData.apply(null, args);
    await populateIntegrations();
  }

  async function publishIntegration(row: any) {
    await integrationUtils.publishIntegrationConfirm(row, {
      confirmation: integrationConfirm,
    });
  }

  async function deleteIntegration(row: any) {
    integrationUtils.deleteIntegrationConfirm(row, {
      confirmation: integrationConfirm,
    });
  }

  async function unpublishIntegration(row: any) {
    await integrationUtils.unpublishIntegrationConfirm(row, {
      confirmation: integrationConfirm,
    });
  }

  async function resumeIntegration(row: any) {
    await integrationUtils.resumeIntegrationConfirm(row, {
      confirmation: integrationConfirm,
    });
  }

  async function pauseIntegration(row: any) {
    await integrationUtils.pauseIntegrationConfirm(row, {
      confirmation: integrationConfirm,
    });
  }

  async function integrationConfirm(type: string, row: any) {
    await integrationUtils.integrationConfirm(type, row);
    await populateIntegrations();
  }

  const handleNavigate = (path: string, row?: any) => {
    row = data.find(a => a.name === path)
    const rowId = row?._id || row?.id || localRequiredData?.selectedRow?._id || localRequiredData?.selectedRow?.id || '';
    let finalPath = path;
    
    if (!path.includes('{id}')) {
      finalPath = `/feedx/connections/detail/${rowId}`;
    } else {
      finalPath = path.replace('{id}', rowId);
    }
    
    if (!rowId) {
      console.error('No row ID found for navigation:', { row, selectedRow: localRequiredData?.selectedRow });
      return;
    }
    
    navigate(finalPath);
  };

  const handleRowSelection = (selectedRow: any) => {
    setLocalRequiredData({ selectedRow: selectedRow });
    setSelectedRow(selectedRow.row);
    populateIntegrationsWithRow(selectedRow.row);
  };

  const handleRowClick = (row: any) => {
    handleRowSelection(row);
  };

  const populateIntegrationsWithRow = async (selectedRow: any) => {
    if (!utilService.checkPerms({ FX_Integration: ['read'] })) {
      return;
    }

    if (selectedRow && selectedRow._id) {
      const query = {
        $or: [
          { 'inputProperties.connection': selectedRow._id },
          {
            'responseProperties.connection': selectedRow._id,
          },
        ],
      };

      try {
        const result: any = await integrationsService.getIntegrations({
          query: JSON.stringify(query),
          populate: JSON.stringify({
            path: 'template',
            select: 'name',
          }),
          sort: JSON.stringify(config?.integrations?.queryOptions?.sort),
        });

        setSecondaryData(result);
        return;
      } catch (err: any) {
        alertService.errorAlert(
          err?.errorMessage ||
            err?.response?.data?.message ||
            sharedConstants.defaultErrorMessage
        );
      }
    }

    setSecondaryData([]);
  };

  const handlers = {
    edit: edit,
    delete: deleteHandler,
    test: test,
    populateIntegrations: populateIntegrations,
    resetSelection: resetSelection,
    selectRowHandler: (row: any) => handleRowSelection(row),
    deleteIntegration: deleteIntegration,
    copyIntegration: (row: any) =>
      integrationUtils.copyIntegration(row, populateIntegrations),
    editIntegration: integrationUtils.editIntegration,
    runOnceIntegration: integrationUtils.runOnceIntegration,
    resumeIntegration: resumeIntegration,
    pauseIntegration: pauseIntegration,
    publishIntegration: publishIntegration,
    unpublishIntegration: unpublishIntegration,
    uploadFile: integrationUtils.uploadFile,
  };

  return (
    <div className="w-full overflow-x-auto">
      {!isLoading && config && (
        <AdvancedSelectableDataTable
          title="Connections"
          description="Manage and monitor your connection configurations"
          rows={transformData(data)}
          columns={createConnectionColumns(config)}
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
          onNavigate={handleNavigate}
        />
      )}

      {!isLoading && utilService.checkPerms({ FX_Integration: ['read'] }) && (
        <div>
          <div className="bg-[--md-sys-color-surface-container-lowest] border-b border-t border-gray-200">
            <div className="flex p-6">
              <Typography variant="headline-medium" className = "host-text-font-semibold" as="h3">Integrations</Typography>
            </div>
          </div>

          {config && (
            <IntegrationList
              config={config.integrations}
              data={secondaryData}
              handler={handlers}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ConnectionList;
