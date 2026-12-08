import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useIntegrations } from '@/services/integrations/useIntegrations';
import IntegrationList from '../integration/IntegrationList';

import './index.css';
import { useIntegrationUtils } from '@/services/IntegrationUtilsService/IntegrationUtilsService';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { Typography, AdvancedSelectableDataTable } from '@lm-org/rds';
import { useAppNavigate } from '@/hooks/useAppNavigate';

interface TemplateListProps {
  config: any;
  data: any[];
  handler: any;
  requiredData: any;
  isLoading?: boolean;
}

const TemplateList: React.FC<TemplateListProps> = ({
  config,
  data,
  handler,
  requiredData,
  isLoading = false,
}) => {
  const [secondaryData, setSecondaryData] = useState<any[]>([]);
  const [selectedRow, setSelectedRow] = useState<any>({});
  const { getIntegrationsBKP } = useIntegrations();
  const integrationUtils = useIntegrationUtils();
  const { errorAlert } = useSnackbar();
  const navigate = useAppNavigate();
  const useRefPrevSelectons = useRef<string[]>([]);
  const [selection, setSelection] = useState<any>({ type: "include", ids: new Set(requiredData?.selectedData?.map((e: any) => e._id) || []) });

  const populateIntegrations = useCallback(async (templateId = '') => {
    try {
      // if (data.length && (requiredData.selectedRow && requiredData.selectedRow._id)) {
      if ((requiredData?.selectedRow?._id || templateId)) {
        if (data.length) {
          const query = {
            template: requiredData?.selectedRow?._id || templateId || '',
          };
          const params: Record<string, string> = { query: JSON.stringify(query) };

          if (config?.queryOptions?.sort) {
            try {
              params.sort = JSON.stringify(config.queryOptions.sort);
            } catch (error) {
              console.error('Failed to stringify sort object:', error);
            }
          }
          const response: any = await getIntegrationsBKP(params);
          setSecondaryData(response);
        } else {
          setSecondaryData([]);
        }
      }
    } catch (err: any) {
      errorAlert((err && err?.response?.data?.message) || 'An error occurred');
    }
  }, [requiredData, data, config, errorAlert, getIntegrationsBKP]);

  const transformData = (data: any[]) => {
    return data?.map((item, index) => ({
      ...item,
      id: item._id || `row-${index}`,
      lastUpdatedBy: item.updatedBy?.login,
      lastUpdatedAt: item.updatedAt,
      description: item.description || '-',
      'partner.name': item.partner?.name || '-',
    })) || [];
  };

  const createTemplateColumns = (config: any) => {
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
              linkPath: '/feedx/templates/detail/{id}',
              clickable: true,
            };
          } else if (column.name === 'description') {
            columnConfig = { ...columnConfig, flex: 1.5, minWidth: 150, width: 200 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'rcxProcess') {
            columnConfig = { ...columnConfig, flex: 1, minWidth: 100, width: 120 };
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
            columnConfig = { ...columnConfig, flex: 1, minWidth: 110, width: 150 };
            return {
              ...columnConfig,
              type: 'status',
              valueFormat: column.valueFormat,
            };
          } else if (column.name === 'lastUpdatedAt') {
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
            width: 250,
            minWidth: 250,
            actions: config.actions?.map((action: any) => ({
              name: action.clickHandler,
              label: action.toolTip,
              iconname: action.iconname,
              clickHandler: (row: any) => {
                if (handlers[action.clickHandler as keyof typeof handlers]) {
                  (handlers[action.clickHandler as keyof typeof handlers] as (row: any) => void)(row);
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

  // Integration actions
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

  // Integration confirmation
  async function integrationConfirm(type: string, row: any) {
    await integrationUtils.integrationConfirm(type, row);
    await populateIntegrations();
  }

  const handleNavigate = (path: string, row?: any) => {
    row = data.find(a => a.name === path)
    const rowId = row?._id || row?.id || selectedRow?._id || selectedRow?.id || '';
    let finalPath = path;

    if (!path.includes('{id}')) {
      finalPath = `/feedx/templates/detail/${rowId}`;
    } else {
      finalPath = path.replace('{id}', rowId);
    }

    if (!rowId) {
      console.error('No row ID found for navigation:', { row, selectedRow });
      return;
    }

    navigate(finalPath);
  };

  const handlers = {
    edit: (row: any) => handler.edit(row),
    copy: (row: any) => handler.copy(row),
    delete: (row: any) => handler.delete(row),
    export: (row: any) => handler.export(row),
    getSelectedElements: (selectedData: any[]) => {
      if (handler.getSelectedElements) {
        handler.getSelectedElements(selectedData);
      }
    },
    populateIntegrations,
    resetSelection: (data: any[]) => setSelectedRow(data[0] || {}),
    selectRowHandler: (row: any) => handleRowSelection(row),
    copyIntegration: (row: any) => integrationUtils.copyIntegration(row, populateIntegrations),
    deleteIntegration: (row: any) => deleteIntegration(row),
    editIntegration: integrationUtils.editIntegration,
    runOnceIntegration: integrationUtils.runOnceIntegration,
    resumeIntegration: resumeIntegration,
    pauseIntegration: (row: any) => pauseIntegration(row),
    publishIntegration: (row: any) => publishIntegration(row),
    unpublishIntegration: (row: any) => unpublishIntegration(row),
    uploadFile: integrationUtils.uploadFile,
  };

  const customStatusRenderer = (status: string) => {
    const statusValue = status || '-';

    const getStatusColor = (status: string) => {
      const normalizedStatus = status.toLowerCase().replace(/\s+/g, '');

      switch (normalizedStatus) {
        case 'published':
          return {
            color: '#15803d',
            borderColor: '#bbf7d0'
          };
        case 'revision':
          return {
            color: '#a16207',
            borderColor: '#fde68a'
          };
        case 'publishfailed':
          return {
            color: '#dc2626',
            borderColor: '#fecaca'
          };
        case 'paused':
          return {
            color: '#c2410c',
            borderColor: '#fdba74'
          };
        case 'active':
        case 'success':
          return {
            color: '#15803d',
            borderColor: '#bbf7d0'
          };
        case 'draft':
        case 'pending':
          return {
            color: '#a16207',
            borderColor: '#fde68a'
          };
        case 'failed':
        case 'error':
          return {
            color: '#dc2626',
            borderColor: '#fecaca'
          };
        case 'inactive':
        case 'disabled':
          return {
            color: '#374151',
            borderColor: '#d1d5db'
          };
        default:
          return {
            color: '#1d4ed8',
            borderColor: '#bfdbfe'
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

  const handleRowSelection = (selectedRowData: any) => {
    if (!config.selectRow) {
      return;
    }
    requiredData.selectedRow = selectedRowData.row;
    setSelectedRow(selectedRowData.row);
    populateIntegrations();
  };

  const handleRowClick = (row: any) => {
    handleRowSelection(row);
  };

  useEffect(() => {
    if (data.length) {
      //setSelectedRow(data[0]);
      populateIntegrations(data[0]?._id);
    }
  }, [data]);

  useEffect(() => {
    populateIntegrations();
  }, [requiredData, data, populateIntegrations]);

  return (
    <div>
      <div className="responsive-table">
        {!isLoading && config && (
          <AdvancedSelectableDataTable
            title="Templates"
            description="Manage and monitor your template configurations"
            rows={transformData(data)}
            columns={createTemplateColumns(config)}
            checkboxSelection={true}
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
            customStatusRenderer={customStatusRenderer}
            // rowSelectionModel={showCheckboxes ? selectedRows.map(row => row.id) : undefined}
            rowSelectionModel={selection}
            onRowSelectionModelChange={(newSelection: any) => {
              setSelection({
                type: newSelection.type,
                ids: new Set(newSelection.ids),
              });
              
              console.log('newSelection', newSelection);
              const prevRows = [...useRefPrevSelectons.current];
              if (newSelection?.type === 'exclude') {
                requiredData.selectedData = [...data];
              }
              else {
                // const selectedRowId = useRefPrevSelectons.current.filter(item => !Array.from(newSelection.ids).includes(item))[0];

                if (newSelection?.type === 'include' && Array.from(newSelection.ids).length === 0) {
                  requiredData.selectedData = [];
                }
                else {
                  if (!requiredData.selectedData) {
                    requiredData.selectedData = [];
                  }
                  requiredData.selectedData = [...data].filter(e => Array.from(newSelection.ids).includes(e._id));

                }
              }
              useRefPrevSelectons.current = requiredData.selectedData.map((e: any) => e._id);
              const diff = [
                ...useRefPrevSelectons.current.filter(x => !prevRows.includes(x)),
                ...prevRows.filter(x => !useRefPrevSelectons.current.includes(x))
              ];

              if (diff.length === 1 && newSelection?.type !== 'exclude') {
                const selectedDataRow = [...data].filter(e => e._id === diff[0])[0];
                setSelectedRow(selectedDataRow);
                populateIntegrations(selectedDataRow?._id);
              }
              if (handlers['getSelectedElements']) {
                handlers['getSelectedElements'](requiredData.selectedData);
              }
            }}
          />
        )}
      </div>
      {!isLoading && (
        <div className="flex flex-col">
          <div className="border-b border-t border-[#EAECF0] bg-[--md-sys-color-surface-container-lowest]">
            <div className="px-6 py-7">
              <Typography variant="headline-medium" className = "host-text-font-semibold" as="h3">Integrations</Typography>
            </div>
          </div>
          <IntegrationList
            config={config.integrations}
            // parentData={requiredData.selectedRow}
            data={secondaryData}
            handler={handlers}
          />
        </div>
      )}
    </div>
  );
};

export default TemplateList;
