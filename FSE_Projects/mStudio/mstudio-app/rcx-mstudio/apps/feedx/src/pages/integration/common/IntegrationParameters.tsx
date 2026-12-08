import React, { useState, useEffect, useRef } from 'react';
import { FiSearch, FiPlus } from 'react-icons/fi';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import CreateEditIntegrationParameter from './CreateEditIntegrationParameter';
import { Plus } from 'lucide-react';
import { Button, Divider, TextField, AdvancedSelectableDataTable } from '@lm-org/rds';
import { useTemplates } from '@/services/templates/useTemplates';

interface IntegrationParametersProps {
  data: any[];
  handlers: any;
  isView?: boolean;
  properties: any;
  dataChange?: (data: any[]) => void; // Updated to match prop name in parent component
}

const IntegrationParameters: React.FC<IntegrationParametersProps> = ({
  data: initialData,
  handlers,
  isView = false,
  properties,
  dataChange, // Updated to match prop name in parent component
}) => {
  const [data, setData] = useState<any[]>([]);
  const [dataCollection, setDataCollection] = useState<any[]>([]);
  const [searchedValue, setSearchedValue] = useState('');
  const [config, setConfig] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<any>(null);
  const [templateType, setTemplateType] = useState<any>();
  const [parameterLookupMap, setParameterLookupMap] = useState(new Map<string, string>());
  const dataRef = useRef(initialData);

  // Get the proper function from useUiConfig
  const uiConfigService = useUiConfig();

  const templatesService = useTemplates();
  const [isCreateDisabled, setIsCreateDisabled] = useState(false);

  // Transform data for AdvancedSelectableDataTable
  const transformData = (data: any[]) => {
    if (!data || !Array.isArray(data)) return [];
    
    return data.map((item, index) => ({
      id: item.name || `temp-${index}`,
      ...item,
    }));
  };

  // Create columns for AdvancedSelectableDataTable
  const createIntegrationParametersColumns = (config: any) => {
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
          } else if (column.name === 'type') {
            columnConfig = { ...columnConfig, flex: 1.5, minWidth: 150, width: 200 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'value') {
            columnConfig = { ...columnConfig, flex: 1.5, minWidth: 150, width: 200 };
            return {
              ...columnConfig,
              type: 'string',
            };
          } else if (column.name === 'description') {
            columnConfig = { ...columnConfig, flex: 2, minWidth: 200, width: 250 };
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
                  handleEdit(row);
                } else if (action.clickHandler === 'delete') {
                  const rowIndex = data.findIndex(item => item.name === row.name);
                  handleDelete(row, rowIndex);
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

  // Load the configuration on component mount
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        // Use the service directly to get the list view config
        const configData = await uiConfigService.getListViewConfig(
          'integration-parameters'
        );
        // console.log("Fetched integration parameters config:", configData);
        setConfig(configData);
        if (properties.template) {
          const query: any = {
            query: JSON.stringify({ _id: properties.template }),
          };
          const template: any = await templatesService.getTemplates(query);
          if (template) {
            setTemplateType(template[0].rcxProcess);
            buildParameterLookupMap(template[0].rcxProcess);
          }
        }
      } catch (error) {
        console.error('Error fetching integration parameters config:', error);
      }
    };

    fetchConfig();
  }, []);

  // Update local data when initialData changes
  useEffect(() => {
    if (initialData) {
      setData(initialData);
      setDataCollection(initialData);
      dataRef.current = initialData;
      setIsCreateDisabled(getAvailableParameters(templateType, initialData).length === 0);
    }
    if (templateType) {
      setIsCreateDisabled(getAvailableParameters(templateType, initialData).length === 0);
    }
  }, [initialData, templateType]);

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

  // Get display label for parameter
  const getParameterLabel = (parameterValue: string): string => {
    return parameterLookupMap.get(parameterValue) || parameterValue;
  };

  const buildParameterLookupMap = (templateTypeValue: string): void => {
    const enumData = handlers?.getEnumsByType('IntegrationParameters');
    if (!enumData?.length) {
      return;
    }
    const newMap = new Map<string, string>();
    enumData
      .filter((parameter: any) => parameter.context === templateTypeValue)
      .forEach((parameter: any) => {
        newMap.set(parameter.value, parameter.label);
      });
    setParameterLookupMap(newMap);
  };

  const handler = {
    edit: handleEdit,
    delete: handleDelete,
    getParameterLabel: getParameterLabel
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
    const newData = data.map(parameter =>
      parameter.name === editingRow.name ? updatedParameter : parameter
    );
    setData(newData);
    dataRef.current = newData;

    // Update parent component with new data
    if (dataChange) {
      dataChange(newData);
    }
    setIsCreateDisabled(getAvailableParameters(templateType, newData).length === 0);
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
      setData(
        dataCollection.filter(el => {
          const paramLabel = getParameterLabel(el.name);
          return el.name?.toLowerCase().includes(value) || 
                 paramLabel?.toLowerCase().includes(value);
        })
      );
    } else {
      setData(dataCollection);
    }
  };

  // Calculate remaining available parameters
  const getAvailableParameters = (templateType : any, data: any[]) => {
    const enumData = handlers?.getEnumsByType('IntegrationParameters');
    if (!enumData?.length) {
      return [];
    }
    
    const parametersForTemplate = enumData.filter(
      (parameter: any) => parameter.context === templateType
    );
    
    const usedParameterNames = data?.map((param: any) => param.name) || [];
    
    return parametersForTemplate.filter(
      (parameter: any) => !usedParameterNames.includes(parameter.value)
    );
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="px-8 pt-6 pb-4">
        <div className="text-base font-semibold text-gray-900">
            <span className="text-lg font-semibold text-gray-800">
              Integration Parameters
            </span>
        </div>
        <Divider className="py-2" />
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
                <TextField
                  id="search-integration-parameter"
                  label=""
                  type="text"
                  placeholder="Search by Parameter Name"
                  // className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  value={searchedValue}
                  onChange={handleSearchInputChange}
                />
              </div>
            </div>

            {!isView && (
              <Button
                variant="filled"
                type="button"
                // className="text-[#ffffff] px-4 py-2 rounded flex items-center"
                onClick={openDialog}
                aria-label="Create Parameter"
                leftIcon={<Plus className="w-5 h-5 mr-2" />}
                disabled={isCreateDisabled}
              >
                Create New
              </Button>
            )}
          </div>

          {/* Table */}
          <div className="relative overflow-x-auto">
            {config && (
              <AdvancedSelectableDataTable
                title="Integration Parameters"
                description="Manage and monitor your integration parameter configurations"
                rows={transformData(data)}
                columns={createIntegrationParametersColumns(config)}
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

      {/* Dialog */}
      {isDialogOpen && (
        <CreateEditIntegrationParameter
          isOpen={isDialogOpen}
          onClose={closeDialog}
          data={{
            row: editingRow || data,
            handlers: handlers,
            templateType: templateType,
            allParameters: data
          }}
          onSave={handleDialogSave}
        />
      )}
    </div>
  );
};

export default IntegrationParameters;
