import React, { useEffect, useState, useRef, useMemo } from 'react';
// Import our custom navigation hook instead of the default React Router hook
import { useAppNavigate } from '@/hooks/useAppNavigate';
import { Button, Select, TextField, Typography } from '@lm-org/rds';
import ConnectionList from './ConnectionList';

import { sharedConstants } from '@/constants/shared-constants';
import { useAuth } from '@/services/auth/useAuth';
import { useConnections } from '@/services/connections/useConnections';
import { usePartners } from '@/services/partners/usePartners';
import { usePrograms } from '@/services/programs/usePrograms';
import { useDrawer } from '@/services/drawer/useDrawer';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import { ConfirmationDialog } from '@/components/common';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { Plus, RotateCw, Search } from 'lucide-react';

export interface Options {
  id: string;
  name: string;
}

const ConnectionsTable: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [config, setConfig] = useState<any>({});
  const [cfgOpt, setCfgOpt] = useState<any>({});
  const [dataCollection, setDataCollection] = useState<any[]>([]);
  const [searchValue, setSearchValue] = useState<string>('');
  const [selectedData, setSelectedData] = useState<any[]>([]);
  const [inputFieldValue, setInputFieldValue] = useState<any[]>([]);
  const [requiredData, setRequiredData] = useState<any>({});
  const [errors, setErrors] = useState<any[]>([]);
  const [refresh, setRefresh] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [partnerNameOptions, setPartnerNameOptions] = useState<Options[]>([]);
  const [connectionTypeOptions, setConnectionTypeOptions] = useState<Options[]>(
    []
  );
  const [connectionNameOptions, setConnectionNameOptions] = useState<Options[]>(
    []
  );
  const [lastUpdatedByOptions, setLastUpdatedByOptions] = useState<Options[]>(
    []
  );

  const drawerRef = useRef<any>(null);

  // Hooks
  const navigate = useAppNavigate();
  const utilsService = useUtils();
  const uiConfigService = useUiConfig();
  const alertService = useSnackbar();
  const drawerService = useDrawer();
  const programsService = usePrograms();
  const partnersService = usePartners();
  const connectionsService = useConnections();
  const authService = useAuth();
  const matDialog = useMatDialog();

  const pageName = 'connections';

  const connectionTestOptions: Options[] = [
    { id: '1', name: 'Valid' },
    { id: '2', name: 'Invalid' },
  ];

  // Handlers for the connection list
  const getDataHandlers = {
    delete: deleteConnection,
    edit: edit,
    test: test,
  };

  // Initialize component
  useEffect(() => {
    const initialize = async () => {
      // Load config
      const connectionsConfig =
        (await uiConfigService.getListViewConfig('connections')) || {};
      const integrationsConfig =
        (await uiConfigService.getListViewConfig('integrations')) || {};

      // Process integrations config
      const processedIntegrationsConfig = JSON.parse(
        JSON.stringify(integrationsConfig)
      );
      if (processedIntegrationsConfig.data) {
        processedIntegrationsConfig.data =
          processedIntegrationsConfig.data.filter((i: any) => {
            if (i.modifySource) {
              i.source = 'connections';
            }
            if (!i?.displayPages) {
              return true;
            } else {
              return i.displayPages.includes('connections');
            }
          });
      }

      connectionsConfig.integrations = processedIntegrationsConfig;
      connectionsConfig.filters = utilsService.getPageFilters(pageName) || {};
      setSearchValue(connectionsConfig.filters?.searchValue || '');

      setConfig(connectionsConfig);
      setRefresh(connectionsConfig?.refresh ?? false);
      setCfgOpt(connectionsConfig.filterOptions || {});

      await getData();
      setRequiredData({ selectedData: selectedData || [] });
      drawerService.setDrawerState(false);
    };

    initialize();
  }, []);

  // Main data fetching function
  async function getData() {
    await getFilterData();
    await getListData();
  }

  // Refresh data function
  async function getRefreshData() {
    await getListData();
  }

  // Get filter data
  async function getFilterData() {
    try {
      // Set up Connection Test Status options
      setConfig((prevConfig: any) => ({
        ...prevConfig,
        'Connection Test Status': connectionTestOptions,
      }));

      // Get connection type enums
      const enumsQuery = {
        query: JSON.stringify({
          type: 'ConnectionType',
          lang: 'en',
        }),
        select: 'label,value',
      };

      const enums: any = await programsService.getEnums(enumsQuery);
      getDropDownEnums(enums);

      // Get partners
      const allPartners: any = await partnersService.getPartners({});
      getPartnerNameOptions(allPartners);
    } catch (err: any) {
      alertService.errorAlert(
        err?.errorMessage ||
        err?.response?.data?.message ||
        sharedConstants.defaultErrorMessage
      );
    }
  }

  // Get connection list data
  async function getListData() {
    try {
      setIsLoading(true);
      const userDetail = await authService.getUser();
      const partner = userDetail.partner || '';

      const partnerQuery: any = {
        populate: JSON.stringify([
          { path: 'partner', select: 'name' },
          { path: 'updatedBy', select: 'login' },
        ]),
      };

      if (partner) {
        partnerQuery.query = JSON.stringify({ partner });
      }

      // Fetch connections
      const s3Data: any = await connectionsService.getConnections({
        type: 's3',
        params:  partnerQuery 
      }
      );
      const sftpData: any = await connectionsService.getConnections(
        {
          type: 'sftp',
          params: partnerQuery 
        }
      );
      const combinedData = [...s3Data, ...sftpData];

      setData(combinedData);
      setDataCollection(combinedData);

      getConnectionNameOptions(combinedData);
      getUpdatedByOptions(combinedData);

      // Filter data
    } catch (err: any) {
      alertService.errorAlert(
        err?.errorMessage ||
        err?.response?.data?.message ||
        sharedConstants.defaultErrorMessage
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    // Set up drawer state
    if (config && config?.filters && Object.keys(config?.filters)) {
      utilsService.filterListData(
        {
          data: data,
          dataCollection: dataCollection,
          config,
          pageName,
          searchValue,
        },
        setData
      );
    }
    if (
      Object.keys(config?.filterOptions || []).length &&
      Object.keys(config?.filters || []).length
    ) {
      for (const key in config.filterOptions) {
        const selectedValue =
          config.filters[config.filterOptions[key].field] || [];
        if (selectedValue.length > 0) {
          const optionsKey = config.filterOptions[key].label;
          const selectedOptions = (config[optionsKey] || [])
            .filter((item: any) => {
              if (Array.isArray(selectedValue)) {
                return selectedValue.includes(item.name);
              }
              return selectedValue === item.name;
            })
            .map((item: any) => item.id);
          setConfig((prevConfig: any) => ({
            ...prevConfig,
            ['selected ' + config.filterOptions[key].label]: selectedOptions,
          }));
        }
      }
    }
  }, [dataCollection, config.filters, config.filterOptions]);

  // Get all connections
  async function getAllConnections() {
    const partnerQuery: any = {
      populate: JSON.stringify([
        { path: 'partner', select: 'name' },
        { path: 'updatedBy', select: 'login' },
      ]),
    };

    if (config && config.queryOptions && config.queryOptions.sort) {
      partnerQuery.sort = JSON.stringify(config.queryOptions.sort);
    }

    try {
      const s3Data: any = await connectionsService.getConnections(
        's3',
        partnerQuery
      );
      const sftpData: any = await connectionsService.getConnections(
        'sftp',
        partnerQuery
      );
      const data = [...s3Data, ...sftpData];

      data.forEach(connection => {
        connection.encAndComp =
          (connection.encryptionEnabled ? 'Y' : 'N') +
          '/' +
          (connection.compressionEnabled ? 'Y' : 'N');
      });

      return data;
    } catch (err: any) {
      alertService.errorAlert(
        err?.errorMessage ||
        err?.response?.data?.message ||
        sharedConstants.defaultErrorMessage
      );
      return [];
    }
  }

  // Helper functions for options
  function getPartnerNameOptions(partners: any[]) {
    const options = partners.map(p => {
      return { name: p.name, id: p._id };
    });

    setPartnerNameOptions(options);
    setConfig((prevConfig: any) => ({
      ...prevConfig,
      Partner: options,
    }));
  }

  function getDropDownEnums(enums: any[]) {
    const options = enums.map(e => {
      return { name: e.value, id: e._id };
    });

    setConnectionTypeOptions(options);
    setConfig((prevConfig: any) => ({
      ...prevConfig,
      'Connection Type': options,
    }));
  }

  function getUpdatedByOptions(data: any[]) {
    const updatedOptions = [...lastUpdatedByOptions];

    for (const item of data) {
      const updatedByArray = updatedOptions.map(obj => obj.name);
      const uniqueUpdatedBySet = new Set(updatedByArray);
      const uniqueUpdatedByArray = Array.from(uniqueUpdatedBySet);

      if (
        item.updatedBy?.login &&
        !uniqueUpdatedByArray.includes(item.updatedBy?.login)
      ) {
        const updatedByObj = {
          name: item.updatedBy?.login,
          id: item.updatedBy?._id,
        };
        updatedOptions.push(updatedByObj);
      }
    }

    setLastUpdatedByOptions(updatedOptions);
    setConfig((prevConfig: any) => ({
      ...prevConfig,
      'Last Updated By': updatedOptions,
    }));
  }

  function getConnectionNameOptions(data: any[]) {
    const options = [...connectionNameOptions];

    for (const item of data) {
      const connectionNameArray = options.map(obj => obj.name);
      const connectionNameSet = new Set(connectionNameArray);
      const uniqueConnectionNameArray = Array.from(connectionNameSet);

      if (!uniqueConnectionNameArray.includes(item.name)) {
        const connectionNameObj = {
          name: item.name,
          id: item._id,
        };
        options.push(connectionNameObj);
      }
    }

    setConnectionNameOptions(options);
    setConfig((prevConfig: any) => ({
      ...prevConfig,
      'Connection Name': options,
    }));
  }

  // Action handlers
  function edit() {
    // Perform edit action for the row
    console.log('Edit connection');
  }

  function deleteConnection(row: any): void {
    matDialog.open({
      component: ConfirmationDialog,
      data: {
        schema: 'Delete Connection',
        content: `Are you sure that you want to delete <strong>${row.name}</strong>?`,
        confirmButton: 'Yes, Delete',
        cancelButton: 'No',
        confirmation: () => confirmationDialog(row),
      },
      width: '600px',
    });
  }

  async function confirmationDialog(row: any) {
    try {
      await connectionsService.deleteConnections(row);
      alertService.successAlert('Connection deleted successfully');
      await getListData();
    } catch (err: any) {
      alertService.errorAlert(
        err?.errorMessage ||
        err?.response?.data?.message ||
        'Cannot delete connection'
      );
    }
  }

  function createConnection() {
    navigate('/connections/create');
  }

  const handleChange = (options: any) => {
    utilsService.onChange(
      {
        config,
        searchValue,
        dataCollection,
        pageName,
        data,
      },
      options,
      true,
      setData
    );
  };

  const resetFilters = () => {
    setSearchValue('');
    setConfig((prev: any) => ({ ...prev, filters: {} }));
    Object.entries(cfgOpt || {}).forEach(([_, item]) => {
      setConfig((prev: any) => ({
        ...prev,
        ['selected ' + (item as any).label]: [], // or '' if not multiple
      }));
    });

    setData(dataCollection);
    utilsService.resetPageFilters(pageName);
  };

  const getSelectedValue = (list: any = [], fieldName: string | number) => {
    const filters = config.filters[fieldName] || [];
    return list.filter((l: any) => filters.includes(l.name));
  };

  const selectedValues = useMemo(() => {
    const result: any = {};
    Object.entries(cfgOpt || {}).forEach(([key, item]: any) => {
      result[item.field] = getSelectedValue(config[item.label], item.field);
    });
    return result;
  }, [cfgOpt, config]);

  async function test(row: any) {
    try {
      const dataCopy: any = JSON.stringify(row);
      const formData = new FormData();
      formData.append('data', dataCopy);

      const data = await connectionsService.connectionsValidate(formData);

      if (data) {
        matDialog.open({
          component: ConfirmationDialog,
          data: {
            schema: 'Connection Established',
            type: 'successDialog',
            message: 'Test Successful',
            disableCancelButton: true,
            confirmButton: 'Ok',
            confirmation: async () => {
              await getListData();
            },
          },
          width: '600px',
        });
      }
    } catch (err: any) {
      let error: any = '';
      const errorMessage =
        err?.errorMessage ||
        err?.response?.data?.message ||
        sharedConstants.defaultErrorMessage;

      if (err?.errorCode === 1508) {
        const errKeys = Object.keys(err.errors || {});
        error = errKeys.map(key => {
          return { key: key, value: err.errors[key] };
        });
      }

      matDialog.open({
        component: ConfirmationDialog,
        data: {
          schema: 'Connection Failed',
          disableCancelButton: true,
          confirmButton: 'Ok',
          type: error ? 'errorDialog' : '',
          content: error || errorMessage,
        },
        width: '600px',
      });
    }
  }

  // For keyvalue pipe equivalent (maintain original order)
  const originalOrder = () => 0;

  return (
    <>
      {/* Header */}
      <div className="border-b border-gray-200 flex justify-between items-center bg-[--md-sys-color-surface-container-lowest] min-h-[5.3rem]">
        <div className="p-6">
          <Typography variant="headline-medium" className = "host-text-font-semibold" as="h3">Connections</Typography>
        </div>
        <div className="p-6">
          {utilsService.checkPerms({ FX_Connection: ['create'] }) && (
            <Button
              variant="filled"
              leftIcon={<Plus className="w-5 h-5" />}
              onClick={createConnection}
              aria-label="Create Connection"
            >
              Create New
            </Button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 py-8 flex-1 overflow-hidden">
        <div className="h-full flex flex-col rounded-[4px] border border-gray-200 bg-[--md-sys-color-surface-container-lowest]">
          {/* Search and Filter Container */}
          <div className="border-b border-gray-200">
            {/* Search Section */}
            <div className="px-4 py-4 md:py-5 border-b border-gray-200">
              <div className="flex sm:justify-center md:justify-end ">
                <div className="w-full max-w-sm lg:max-w-sm">
                  <TextField
                    type="text"
                    id="connectionsSearch"
                    label=""
                    placeholder={
                      config.searchPlaceholder ??
                      'Search by Connection Name or Description'
                    }
                    onChange={e => {
                      setSearchValue(e.target.value);
                      setConfig((prev: any) => ({
                        ...prev,
                        filters: {
                          ...prev.filters,
                          searchValue: e.target.value,
                        },
                        searchValue: e.target.value,
                      }));
                      handleChange({ input: e.target.value });
                    }}
                    value={searchValue}
                    prefix={
                      <Search className="h-4 w-4 md:h-5 md:w-5 text-gray-400" />
                    }
                  />
                </div>
              </div>
            </div>

            {/* Filter Section with Grid Layout */}
            <div className="px-4 py-4 md:py-5">
              <div className="flex flex-col xl:flex-row xl:items-stretch gap-4 xl:gap-6">
                {/* Filters Grid */}
                <div className="flex-1">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 lg:gap-3">
                    {cfgOpt &&
                      Object.entries(cfgOpt || {}).map(
                        ([key, item]: [string, any], index) => {
                          return (
                            <div
                              key={index}
                              className={`col-span-1 w-full min-w-0`}
                            >
                              <Select
                                id={item.field}
                                label={item.label}
                                multiple
                                searchable
                                placeholder={`${item.placeholder}`}
                                options={(config[item.label] || []).map(
                                  (option: any) => ({
                                    value: option.id ? option['id'] : '',
                                    label: option.name ? option['name'] : '',
                                  })
                                )}
                                value={config['selected ' + item.label]}
                                onChange={(value: any) => {
                                  const selectedOptions = {
                                    fieldName: item.field,
                                    input: (config[item.label] || []).filter(
                                      (a: any) => value.includes(a.id)
                                    ),
                                  };
                                  setConfig((prevConfig: any) => ({
                                    ...prevConfig,
                                    ['selected ' + item.label]: value,
                                  }));
                                  handleChange(selectedOptions);
                                }}
                              />
                            </div>
                          );
                        }
                      )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 flex-shrink-0 xl:pt-6">
                  {refresh && (
                    <Button
                      variant="outlined"
                      size="icon"
                      iconShape="square"
                      iconVariant="outlined"
                      onClick={getRefreshData}
                      aria-label="Refresh"
                      className="flex-shrink-0"
                    >
                      <RotateCw className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    variant="outlined"
                    onClick={resetFilters}
                    className="whitespace-nowrap text-sm"
                  >
                    Reset Filters
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Connection List */}
          <div className="flex-1 overflow-hidden">
            <ConnectionList
              data={data}
              config={config}
              handler={getDataHandlers}
              requiredData={requiredData}
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default ConnectionsTable;
