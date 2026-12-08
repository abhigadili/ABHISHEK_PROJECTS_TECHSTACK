// Assuming this is the file structure - update path if needed
import React, { useState, useEffect } from 'react';
import { FiSearch, FiPlus } from 'react-icons/fi';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import DynamicTable from '@/components/common/DynamicTable/DynamicTable';
import CreateEditAlert, { AlertData } from './CreateEditAlert';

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
  dataChange
}) => {
  const [data, setData] = useState<any[]>(initialData || []);
  const [filteredData, setFilteredData] = useState<any[]>(initialData || []);
  const [searchedValue, setSearchedValue] = useState('');
  const [config, setConfig] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAlert, setEditingAlert] = useState<any>(null);
  
  const uiConfigService = useUiConfig();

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
    console.log("Editing alert:", alert);
    setEditingAlert(alert);
    setIsDialogOpen(true);
  };

  // Handle alert delete
  const handleDeleteAlert = (alert: any, rowNum: number) => {
    console.log("Deleting alert:", alert, "at row:", rowNum);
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
    delete: handleDeleteAlert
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
    console.log("Saving alert:", alertData);
    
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
        _id: `temp-${Date.now()}` // Generate temporary ID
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
      const filtered = data.filter(alert => 
        alert.name?.toLowerCase().includes(value) || 
        alert.email?.toLowerCase().includes(value)
      );
      setFilteredData(filtered);
    } else {
      setFilteredData(data);
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="text-base font-semibold text-gray-900">
          <div className="flex-1">
            <p className="text-lg font-medium text-gray-800">Alerts</p>
          </div>
        </div>
      </div>
      
      {/* Main content */}
      <div className="mt-4">
        {/* Table wrapper */}
        <div className="border border-gray-200 rounded-md mx-3">
          {/* Title and search bar */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div>
              <div className="relative w-[370px]">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <FiSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="search"
                  placeholder="Search by Alert Name or Email"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  value={searchedValue}
                  onChange={handleSearchChange}
                />
              </div>
            </div>
            
            {!isView && (
              <button
                type="button"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-[#0b4a87] hover:bg-[#093a6b] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                onClick={openCreateDialog}
                aria-label="Create Alert"
              >
                <FiPlus className="h-4 w-4 mr-2" /> Create New
              </button>
            )}
          </div>
          
          {/* Table */}
          <div className="relative overflow-x-auto">
            {config && (
              <DynamicTable
                config={config}
                data={filteredData}
                handlers={tableHandlers}
                isView={isView}
              />
            )}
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
            handlers: handlers
          }}
          onSave={handleSaveAlert}
        />
      )}
    </div>
  );
};

export default AlertsProperties;