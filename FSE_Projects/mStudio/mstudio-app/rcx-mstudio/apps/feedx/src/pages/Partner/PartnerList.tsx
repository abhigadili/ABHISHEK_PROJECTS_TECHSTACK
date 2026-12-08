import React, { useState, useEffect } from 'react';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { usePartners } from '@/services/partners/usePartners';
import { useUtils } from '@/services/utils/useUtils';
import { AdvancedSelectableDataTable, Button, Typography } from '@lm-org/rds';
import { Copy, Plus } from 'lucide-react';
import _ from 'lodash';

interface Props {
  config: any;
  data: any;
  handler: any;
  isLoading?: boolean;
}

const PartnerList: React.FC<Props> = ({ config, data, handler, isLoading = false }) => {
  const uiConfigService = useUiConfig();
  const { getUsers: fetchUsersFromService } = usePartners();
  const { checkPerms } = useUtils();

  const [childConfig, setChildConfig] = useState({});
  const [childData, setChildData] = useState([]);
  const [requiredData, setRequiredData] = useState<any>({});
  const [selectedRow, setSelectedRow] = useState<any>(null);

  const transformData = (data: any[]) => {
    const transformed = data?.map((item, index) => ({
      ...item,
      id: item._id || `row-${index}`,
      phone: item.phone || '-',
      email: item.email || '-',
      lastUpdatedBy: item.updatedBy?.login || '-',
      lastUpdatedAt: item.updatedAt,
      partnerName: item.partner?.name || '-'
    })) || [];
    
    // Sort by updatedAt in descending order (most recent first)
    const sortData = transformed.sort((a, b) => {
      const dateA = new Date(a.updatedAt).getTime();
      const dateB = new Date(b.updatedAt).getTime();
      return dateB - dateA;
    });
    return sortData;
  };

  const createPartnerColumns = (config: any) => {
    if (!config?.data) return [];

   return config.data.map((column: any) => {
      let columnConfig = {
        name: column.name,
        label: column.label,
        flex: 0,
        minWidth: 100,
        width: 150,
        ellipsisMaxLength: column.ellipsisMaxLength
      };

      switch (column.type) {
        case 'text':
          if (column.name === 'name') {
            columnConfig = { ...columnConfig, flex: 2, minWidth: 200, width: 250 };
            return {
              ...columnConfig,
              type: 'routerLink',
              linkPath: '/feedx/partners/detail/{id}',
              clickable: true,
            };
          } else if (column.name === 'email') {
            columnConfig = { ...columnConfig, flex: 1.5, minWidth: 180, width: 200 };
            return {
              ...columnConfig,
              type: 'copy',
              copy: true,
              tooltip: 'Copy email to clipboard'
            };
          } else if (column.name === 'phone') {
            columnConfig = { ...columnConfig, flex: 1, minWidth: 120, width: 150 };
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
        case 'nameWithTS':
          columnConfig = { ...columnConfig, flex: 1.5, minWidth: 180, width: 200 };
          return {
            ...columnConfig,
            type: 'TextWithLabel',
            name: column.name === 'updatedBy.login' ? 'lastUpdatedBy' : column.name,
            timestampField: column.subField,
          };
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
              permissionCond: action.permissionCond ?
                (row: any) => checkPerms(action.permissionCond) : undefined,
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

  const createUserColumns = (config: any) => {
    if (!config?.data) return [];

    // Helper function to check if action should be displayed
    const displayConditionBased = (action: any): boolean => {
     return action.permissionCond ? checkPerms(action.permissionCond): true;
    };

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
          if (column.name === 'login') {
            columnConfig = { ...columnConfig, flex: 2, minWidth: 180, width: 200 };
            return {
              ...columnConfig,
              type: 'routerLink',
              linkPath: '/feedx/users/detail/{id}',
              clickable: true,
            };
          } else if (column.name === 'email') {
            columnConfig = { ...columnConfig, flex: 1.5, minWidth: 180, width: 200 };
            return {
              ...columnConfig,
              type: 'copy',
              copy: true,
              tooltip: 'Copy email to clipboard'
            };
          } else if (column.name === 'partner.name') {
            columnConfig = { ...columnConfig, flex: 1.5, minWidth: 150, width: 180 };
            return {
              ...columnConfig,
              name: 'partnerName',
              type: 'string',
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
            timestampField: column.subField,
          };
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
              disabled: () => !displayConditionBased(action),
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

  const resetSelection = (data: any) => {
    if (data && data.length > 0) {
      const sortedData = transformData(data);
      const firstRow = sortedData[0];
      setRequiredData({ selectedRow: firstRow });
      getUsers(firstRow);
    } else {
      setRequiredData({ selectedRow: null });
      setChildData([]);
    }
  };

  const getUsers = async (selectedRow?: any) => {
    if (!checkPerms({ User: ['read'] })) return;
    const rowToUse = selectedRow || requiredData.selectedRow;
    if (rowToUse) {
      const query = {
        query: JSON.stringify({
          partner: rowToUse._id,
          active: true,
        }),
        populate: JSON.stringify([
          { path: 'partner', select: 'name' },
          { path: 'updatedBy', select: 'login' },
        ]),
      };
      const response: any = await fetchUsersFromService(query);
      setChildData(response);
    } else {
      setChildData([]);
    }
  };
  const handleRowSelection = (selectedRow: any) => {
    setRequiredData({ selectedRow: selectedRow });
    setSelectedRow(selectedRow.row);
    getUsers(selectedRow.row);
  };

  const handleRowClick = (row: any) => {
    handleRowSelection(row);
  };

  const handleNavigate = (path: string, linkPath?: any) => {
    let row: any;
    let rowId: any;
    let finalPath = linkPath || path;
    if (linkPath.includes('partners')) {
      row = data.find((a: any) => a.name === path);
      rowId = row?._id || row?.id;
    } else if (linkPath.includes('users')) {
      row = childData.find((a: any) => a.login === path);
      rowId = row?._id || row?.id;
    } else {
      rowId = null;
      row = null;
    }

    if (row?._id) {
      rowId = row._id;
      setSelectedRow(row);
      finalPath = finalPath.replace('{id}', rowId);
    }

 

    if (!rowId) {
      console.error('No row ID found for navigation:', { row, selectedRow });
      return;
    }

    navigate(finalPath);
  };

  const [handlers] = useState({
    edit: (row: any) => handler.edit(row),
    delete: (row: any) => handler.delete(row),
    editUser: (row: any) => handler.editUser(row),
    deleteUser: (row: any) => handler.deleteUser(row),
    selectRowHandler: (row: any) => handleRowSelection(row),
    getUsers,
    resetSelection,
  });

  const navigate = useAppNavigate();

  useEffect(() => {
    uiConfigService
      .getListViewConfig('users')
      .then(config => setChildConfig(config));
  }, []);

  useEffect(() => {
    if (data?.length) {
      // Always select the first row whenever data changes (search/filter/reset)
      const sortedData = transformData(data);
      const firstRow = sortedData[0];
      setRequiredData({ selectedRow: firstRow });
      setSelectedRow(firstRow);
      getUsers(firstRow);
    } else {
      // If data is empty (no search results), clear everything
      setRequiredData({ selectedRow: null });
      setSelectedRow(null);
      setChildData([]);
    }
  }, [data]);

  const createUser = () => {

    const partnerData = requiredData?.selectedRow ? {
      id: requiredData.selectedRow._id || requiredData.selectedRow.id,
      name: requiredData.selectedRow.name,
    } : null;

    navigate('/users/create', { state: { partner: partnerData } });
  };

  return (
    <div>
      {!isLoading && config && (
        <AdvancedSelectableDataTable
          title="Partners"
          description="Manage and monitor your partner relationships"
          rows={transformData(data)}
          columns={createPartnerColumns(config)}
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
            if (params.row.isHostingPartner) {
              className += 'border-l-4 border-[--md-sys-color-primary] ';
            }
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
      {!isLoading && checkPerms({ User: ['read'] }) && (
        <div>
          <div className="flex flex-row justify-between items-center p-6 border-t border-b">
            <Typography variant="headline-medium" className = "host-text-font-semibold" as="h3">Partner Admins</Typography>
            {checkPerms({ User: ['create'] }) && (
              <Button onClick={createUser} leftIcon={<Plus  className="w-5 h-5" />}>
                Create Partner Admins
              </Button>
            )}
          </div>
          {childConfig && (
            <AdvancedSelectableDataTable
              title="Partner Admins"
              description={`Manage admin users for ${selectedRow?.name || ''}`}
              rows={transformData(childData)}
              columns={createUserColumns(childConfig)}
              checkboxSelection={false}
              showFilters={false}
              selectedRow={null}
              showPagination={true}
              pageSizeOptions={[5, 10, 20]}
              paginationModel={{ page: 0, pageSize: 10 }}
              getRowClassName={() => ''}
              rowHeight={64}
              className="rounded-lg advanced-selectable-datatable"
              autoHeight={false}
              iconSize="large"
              onNavigate={handleNavigate}
              hideRowSelectionCSS={false}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default PartnerList;
