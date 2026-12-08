import React, { useEffect, useRef, useState } from 'react';
import { announce } from '@react-aria/live-announcer';
import { AdvancedSelectableDataTable } from '@lm-org/rds';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import _ from 'lodash';
import { useUtils } from '@/services/utils/useUtils';
import { dependencies } from 'echarts';

interface IntegrationListProps {
  config: any;
  data: any[];
  handler: any;
  isView?: boolean;
  isLoading?: boolean;
}

const IntegrationList: React.FC<IntegrationListProps> = ({
  config,
  data,
  handler,
  isView = false,
  isLoading = false,
}) => {
  const navigate = useAppNavigate();
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [requiredData, setRequiredData] = useState<any>({});
  const utils = useUtils();

  const transformData = (data: any[]) => {
    const transformed = data?.map((item, index) => ({
      ...item,
      id: item._id || `row-${index}`,
      lastUpdatedBy: item.updatedBy?.login,
      lastUpdatedAt: item.updatedAt,
      dependencies: item.dependencies,
      description: item.description || '-',
      'template.name': item.template?.name || '-',
      'template.rcxProcess': item.template?.rcxProcess || '-',
      'partner.name': item.partner?.name || '-',
    })) || [];

    // Sort by updatedAt in descending order (most recent first)
    return transformed.sort((a, b) => {
      const dateA = new Date(a.updatedAt || 0).getTime();
      const dateB = new Date(b.updatedAt || 0).getTime();
      return dateB - dateA;
    });
  };

  // Check if condition is met for displaying an action
  const displayConditionBased = (item: any, elementData: any): boolean => {
    let permissionCondRes = true;
    if (item.permissionCond) {
      permissionCondRes = utils.checkPerms(item.permissionCond);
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

  const createIntegrationColumns = (config: any) => {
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
              type: 'routerLink',
              linkPath: '/feedx/integrations/detail/{id}',
              clickable: true,
            };
          } else if (column.name === 'description') {
            columnConfig = { ...columnConfig, flex: 1.2, minWidth: 120, width: 150 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'template.name') {
            columnConfig = { ...columnConfig, flex: 1, minWidth: 120, width: 140 };
            return {
              ...columnConfig,
              type: 'routerLink',
              linkPath: '/feedx/templates/detail/{id}',
              clickable: true,
            };
          } else if (column.name === 'template.rcxProcess') {
            columnConfig = { ...columnConfig, flex: 0.8, minWidth: 100, width: 120 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'partner.name') {
            columnConfig = { ...columnConfig, flex: 0.8, minWidth: 100, width: 120 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'status') {
            columnConfig = { ...columnConfig, flex: 0.8, minWidth: 100, width: 110 };
            return {
              ...columnConfig,
              type: 'status',
              valueFormat: column.valueFormat,
            };
          } else if (column.name === 'lastRunAt') {
            columnConfig = { ...columnConfig, flex: 1, minWidth: 120, width: 140 };
            return {
              ...columnConfig,
              type: 'date',
            };
          } else {
            columnConfig = { ...columnConfig, flex: 0.8, minWidth: 80, width: 100 };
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
            width: 450,
            minWidth: 450,
            actions: config.actions?.map((action: any) => ({
              name: action.clickHandler,
              label: action.toolTip,
              iconname: action.iconname,
              clickHandler: (row: any) => {
                if (handler[action.clickHandler as keyof typeof handler]) {
                  (handler[action.clickHandler as keyof typeof handler] as Function)(row);
                }
              },
              toolTip: action.toolTip,
              disabled: (row: any) => !displayConditionBased(action, row),
              displayCondition: action.dispCondField && action.dispCondValue ?
                (row: any) => {
                  if (action.dispCondField && action.dispCondValue) {
                    const fieldValue = _.get(row, action.dispCondField);
                    if (typeof action.dispCondValue === 'object' && action.dispCondValue.in) {
                      return action.dispCondValue.in.includes(fieldValue);
                    }
                    return fieldValue === action.dispCondValue;
                  }
                  return true;
                } : undefined,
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

  const handleNavigate = (path: string, linkPath?: any) => {
    let row: any = null;
    
    row = data.find(a => a.name === path);
    if (row?._id) {
      setSelectedRow(row);
    }
    let rowId = row?._id || row?.id;
    let finalPath = path;

    if (row && linkPath.includes('integrations')) {
      finalPath = `/feedx/integrations/detail/${rowId}`;
    } else {
      row = data.find(a => (linkPath.includes('templates') &&  a?.template?.name === path));
      setSelectedRow(row);
      rowId = row?._id || row?.id;
      finalPath = `/feedx/templates/detail/${row?.template._id}`;
    }

    if (!rowId) {
      console.error('No row ID found for navigation:', { row, selectedRow: requiredData?.selectedRow });
      return;
    }

    let navigationState = {
      properties: row || requiredData?.selectedRow,
      source: 'integrations'
    };

    if (finalPath.includes('/templates/detail/')) {
      navigationState = {
        properties: row?.template || requiredData?.selectedRow?.template,
        source: 'integrations'
      };
    }

    navigate(finalPath, { state: navigationState });
  };

  const handleRowSelection = (selectedRow: any) => {
    setRequiredData({ selectedRow: selectedRow });
    setSelectedRow(selectedRow.row);
  };

  const handleRowClick = (row: any) => {
    handleRowSelection(row);
  };

  useEffect(() => {
    if (data?.length) {
      if (!requiredData.selectedRow) {
        setRequiredData({ selectedRow: data[0] });
        setSelectedRow(data[0]);
      }
    }
  }, [data]);

  const announceSort = (sortDirection: string | undefined) => {
    if (sortDirection) {
      announce(`Sorted ${sortDirection}ending`);
    } else {
      announce('Sorting cleared');
    }
  };

  const getClassName = (statusParam: string) => {
    return `status-${statusParam.toLowerCase()}`;
  };

  const customStatusRenderer = (status: string) => {
    const statusValue = status || '-';

    const getStatusColor = (status: string) => {
      const normalizedStatus = status.toLowerCase().replace(/\s+/g, '');

      switch (normalizedStatus) {
        case 'published':
          return {
            color: '#054F31',
            borderColor: '#12b76a'
          };
        case 'revision':
          return {
            color: '#7a2e0e',
            borderColor: '#f79009'
          };
        case 'publishfailed':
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
            borderColor: '#1278DF'
          };
        case 'succeeded':
          return {
            color: '#054f31',
            borderColor: '#12B76A'
          };
        case 'processing':
          return {
            color: '#062646',
            borderColor: '#1278DF'
          };
        case 'failed':
          return {
            color: '#7a2e0e',
            borderColor: '#f79009'
          };
        case 'active':
        case 'success':
          return {
            color: '#054F31',
            borderColor: '#12b76a'
          };
        case 'draft':
        case 'pending':
          return {
            color: '#7a2e0e',
            borderColor: '#f79009'
          };
        case 'error':
          return {
            color: '#7a2e0e',
            borderColor: '#f79009'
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

  const handlers = {
    ...handler,
    selectRowHandler: (row: any) => handleRowSelection(row),
  };

  return (
    <div className="responsive-table">
      {!isLoading && config && (
        <AdvancedSelectableDataTable
          title="Integrations"
          description="Manage and monitor your integration configurations"
          rows={transformData(data)}
          columns={createIntegrationColumns(config)}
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
          customStatusRenderer={customStatusRenderer}
          hideRowSelectionCSS={false}
        />
      )}
    </div>
  );
};

export default IntegrationList;
