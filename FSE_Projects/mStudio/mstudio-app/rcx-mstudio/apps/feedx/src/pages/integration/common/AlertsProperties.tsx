// Assuming this is the file structure - update path if needed
import React, { useState, useEffect } from 'react';
import { FiSearch, FiPlus } from 'react-icons/fi';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import CreateEditAlert, { AlertData } from './CreateEditAlert';
import { Button, Divider, TextField, AdvancedSelectableDataTable } from '@lm-org/rds';

interface AlertsPropertiesProps {
  data: any[];
  handlers: any;
  isView?: boolean;
  dataChange: (data: any[]) => void;
}

const AlertsProperties: React.FC<AlertsPropertiesProps> = ({
  data: initialData,
  handlers,
  isView = false,
  dataChange,
}) => {
  const [data, setData] = useState<any[]>(initialData || []);
  const [filteredData, setFilteredData] = useState<any[]>(initialData || []);
  const [searchedValue, setSearchedValue] = useState('');
  const [config, setConfig] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAlert, setEditingAlert] = useState<any>(null);

  const uiConfigService = useUiConfig();

  // Transform data for AdvancedSelectableDataTable
  const transformData = (data: any[]) => {
    if (!data || !Array.isArray(data)) return [];
    
    return data.map((item, index) => ({
      id: item._id || `temp-${index}`,
      ...item,
    }));
  };

  // Create columns for AdvancedSelectableDataTable
  const createAlertsColumns = (config: any) => {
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
              type: 'string',
            };
          } else if (column.name === 'email') {
            columnConfig = { ...columnConfig, flex: 1.5, minWidth: 150, width: 200 };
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
                if (action.clickHandler === 'edit') {
                  handleEditAlert(row);
                } else if (action.clickHandler === 'delete') {
                  const rowIndex = data.findIndex(item => item._id === row._id || item._id === row.id);
                  handleDeleteAlert(row, rowIndex);
                }
              },
              toolTip: action.toolTip,
              disabled: (row: any) => isView,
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

  // Load config on mount
  useEffect(() => {
    const loadConfig = async () => {
      const configData = await uiConfigService.getListViewConfig('alerts');
      setConfig(configData);
    };

    loadConfig();
  }, []);

  // Update local data when initialData changes
  useEffect(() => {
    if (initialData && Array.isArray(initialData)) {
      setData(initialData);
      setFilteredData(initialData);
    } else {
      setData([]);
      setFilteredData([]);
    }
  }, [initialData]);

  // Handle alert edit
  const handleEditAlert = (alert: any) => {
    console.log('Editing alert:', alert);
    setEditingAlert(alert);
    setIsDialogOpen(true);
  };

  // Handle alert delete
  const handleDeleteAlert = (alert: any, rowNum: number) => {
    console.log('Deleting alert:', alert, 'at row:', rowNum);
    const updatedAlerts = data.filter((_, index) => {
      // If alert has an id, filter by id
      if (alert._id && alert._id === _._id) {
        return false;
      }
      // Otherwise filter by row number
      return index !== rowNum;
    });

    setData(updatedAlerts);
    setFilteredData(updatedAlerts);

    // Update parent component
    if (dataChange) {
      dataChange(updatedAlerts);
    }
  };

  // Table handlers
  const tableHandlers = {
    edit: handleEditAlert,
    delete: (row: any) => {
      // Find the row index for the delete operation
      const rowIndex = data.findIndex(item => item._id === row._id || item._id === row.id);
      handleDeleteAlert(row, rowIndex);
    },
  };

  // Open dialog to create new alert
  const openCreateDialog = () => {
    setEditingAlert(null);
    setIsDialogOpen(true);
  };

  // Close dialog
  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingAlert(null);
  };

  // Save alert (create or update)
  const handleSaveAlert = (alertData: AlertData) => {
    console.log('Saving alert:', alertData);

    let updatedAlerts: any[] = [];

    if (editingAlert && editingAlert._id) {
      // Update existing alert
      updatedAlerts = data.map(alert =>
        alert._id === editingAlert._id ? alertData : alert
      );
    } else {
      // Add new alert with generated _id
      const newAlert = {
        ...alertData,
        _id: `temp-${Date.now()}`, // Generate temporary ID
      };
      updatedAlerts = [...data, newAlert];
    }

    // Update local state
    setData(updatedAlerts);
    setFilteredData(updatedAlerts);

    // Update parent component
    if (dataChange) {
      dataChange(updatedAlerts);
    }

    // Close the dialog
    closeDialog();
  };

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase();
    setSearchedValue(value);

    if (value) {
      const filtered = data.filter(
        alert =>
          alert.name?.toLowerCase().includes(value) ||
          alert.email?.toLowerCase().includes(value)
      );
      setFilteredData(filtered);
    } else {
      setFilteredData(data);
    }
  };

  return (
    <div className="w-full min-w-0 overflow-x-auto">
      {/* Header */}
      <div className="px-8 pt-6 pb-4">
        <div className="text-base font-semibold text-gray-900">
            <span className="text-lg font-semibold text-gray-800">
              Alerts
            </span>
        </div>
        <Divider className="py-2" />
      </div>

      {/* Content */}
      <div className="p-3.5 min-w-0">
        <div className="mx-3 border border-gray-200 rounded min-w-0 overflow-x-auto">
          {/* Title and Search Bar */}
          <div className="flex justify-between items-center p-4 border-b border-gray-200">
            <div>
              <div className="relative w-[370px]">
                {/* <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <FiSearch className="h-5 w-5 text-gray-400" />
                </div> */}
                <TextField
                  type="text"
                  id="search-alerts"
                  label=""
                  placeholder="Search by Alert Name"
                  // className="block w-full  border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  value={searchedValue}
                  onChange={handleSearchChange}
                  prefix={<FiSearch />}
                  aria-label="Search Alerts"
                />
              </div>
            </div>

            {!isView && (
              <Button
                variant="filled"
                type="button"
                // className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-[#0b4a87] hover:bg-[#093a6b] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                onClick={openCreateDialog}
                aria-label="Create Alert"
                leftIcon={<FiPlus className="h-5 w-5 mr-2"></FiPlus>}
              >
                Create New
              </Button>
            )}
          </div>

          {/* Table */}
          <div className="w-full overflow-x-auto min-w-0">
            <div className="overflow-x-auto min-w-0">
              {config && (
                <AdvancedSelectableDataTable
                  title="Alerts"
                  description="Manage and monitor your alert configurations"
                  rows={transformData(filteredData)}
                  columns={createAlertsColumns(config)}
                  checkboxSelection={false}
                  selectedRow={null}
                  onRowClick={() => {}}
                  showColumnFilters={false}
                  showFilters={false}
                  showPagination={true}
                  pageSizeOptions={[5, 10, 20]}
                  paginationModel={{ page: 0, pageSize: 10 }}
                  rowHeight={64}
                  className="rounded-lg advanced-selectable-datatable"
                  autoHeight={false}
                  iconSize="large"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dialog */}
      {isDialogOpen && (
        <CreateEditAlert
          isOpen={isDialogOpen}
          onClose={closeDialog}
          data={{
            row: editingAlert,
            handlers: handlers,
            allAlerts: data,
          }}
          onSave={handleSaveAlert}
        />
      )}
    </div>
  );
};

export default AlertsProperties;
