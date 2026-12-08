import React, { useState, useEffect, useRef } from 'react';
import { FiSearch, FiPlus } from 'react-icons/fi';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import DynamicTable from '@/components/common/DynamicTable/DynamicTable';
import CreateEditIntegrationParameter from './CreateEditIntegrationParameter';
import { Plus } from 'lucide-react';

interface IntegrationParametersProps {
  data: any[];
  handlers: any;
  isView?: boolean;
  dataChange?: (data: any[]) => void;  // Updated to match prop name in parent component
}

const IntegrationParameters: React.FC<IntegrationParametersProps> = ({
  data: initialData,
  handlers,
  isView = false,
  dataChange  // Updated to match prop name in parent component
}) => {
  const [data, setData] = useState<any[]>([]);
  const [dataCollection, setDataCollection] = useState<any[]>([]);
  const [searchedValue, setSearchedValue] = useState('');
  const [config, setConfig] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<any>(null);
  const dataRef = useRef(initialData);
  
  // Get the proper function from useUiConfig
  const uiConfigService = useUiConfig();

  // Load the configuration on component mount
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        // Use the service directly to get the list view config
        const configData = await uiConfigService.getListViewConfig('integration-parameters');
        // console.log("Fetched integration parameters config:", configData);
        setConfig(configData);
      } catch (error) {
        console.error("Error fetching integration parameters config:", error);
      }
    };
    
    fetchConfig();
  }, []);

  // Update local data when initialData changes
  useEffect(() => {
    if (initialData) {
      console.log("Initial data updated:", initialData);
      setData(initialData);
      setDataCollection(initialData);
      dataRef.current = initialData;
    }
  }, [initialData]);

  // Define handlers
  const handleEdit = (row: any) => {
    setEditingRow(row);
    setIsDialogOpen(true);
  };

  const handleDelete = (row: any, rowNum: number) => {
    const index = data.findIndex((parameter, ind) => {
      if (!parameter.name && !row.name) {
        return ind === rowNum;
      }
      return parameter.name === row.name;
    });
    
    if (index !== -1) {
      const newData = [...data];
      newData.splice(index, 1);
      setData(newData);
      dataRef.current = newData;
      
      // Update parent component with new data
      if (dataChange) {
        dataChange(newData);
      }
    }
  };

  const handler = {
    edit: handleEdit,
    delete: handleDelete
  };

  // Open dialog for creating new parameter
  const openDialog = () => {
    setEditingRow(null);
    setIsDialogOpen(true);
  };

  // Close dialog
  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingRow(null);
  };

  // Save new parameter
  const saveNewParameter = (newParameter: any) => {
    const newData = [...data, newParameter];
    setData(newData);
    dataRef.current = newData;
    
    // Update parent component with new data
    if (dataChange) {
      dataChange(newData);
    }
  };

  // Update existing parameter
  const updateParameter = (updatedParameter: any) => {
    const newData = data.map((parameter) =>
      parameter.name === editingRow.name ? updatedParameter : parameter
    );
    setData(newData);
    dataRef.current = newData;
    
    // Update parent component with new data
    if (dataChange) {
      dataChange(newData);
    }
  };

  // Handle dialog save
  const handleDialogSave = (result: any) => {
    if (result) {
      if (editingRow) {
        updateParameter(result);
      } else {
        saveNewParameter(result);
      }
    }
    closeDialog();
  };

  // Handle search input change
  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase();
    setSearchedValue(value);
    
    if (value.length) {
      setData(dataCollection.filter(
        (el) => el.name?.toLowerCase().includes(value)
      ));
    } else {
      setData(dataCollection);
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="text-base font-semibold text-gray-900">
          <div className="flex-1">
            <p className="text-lg font-semibold text-gray-800">Integration Parameters</p>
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
                  placeholder="Search by Parameter Name"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  value={searchedValue}
                  onChange={handleSearchInputChange}
                />
              </div>
            </div>
            
            {!isView && (
              <button
                type="button"
                className="bg-[#0b4a87] hover:bg-[#0b4a87] text-[#ffffff] px-4 py-2 rounded flex items-center"
                onClick={openDialog}
                aria-label="Create Parameter"
              >
                <Plus className="w-5 h-5 mr-2" /> Create New
              </button>
            )}
          </div>
          
          {/* Table */}
          <div className="relative overflow-x-auto">
            {config ? (
              <DynamicTable
                config={config}
                data={data}
                handlers={handler}
                isView={isView}
              />
            ) : (
              <div className="p-4 text-center text-gray-500">
                Loading configuration...
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Dialog */}
      {isDialogOpen && (
        <CreateEditIntegrationParameter
          isOpen={isDialogOpen}
          onClose={closeDialog}
          data={{
            row: editingRow || data,
            handlers: handlers
          }}
          onSave={handleDialogSave}
        />
      )}
    </div>
  );
};

export default IntegrationParameters;