import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppNavigate } from '@/hooks/useAppNavigate';

// Icons

// Components
import IntegrationGrid from './IntegrationGrid';
import IntegrationList from './IntegrationList';

// Services
import { useUtils } from '@/services/utils/useUtils';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useIntegrations } from '@/services/integrations/useIntegrations';
import { useConnections } from '@/services/connections/useConnections';
import { useAuth } from '@/services/auth/useAuth';
import { usePrograms } from '@/services/programs/usePrograms';
import { usePartners } from '@/services/partners/usePartners';
import { useTemplates } from '@/services/templates/useTemplates';

// Constants
import { sharedConstants } from '@/constants/shared-constants';
import { useService } from '@/services/service';
import { useIntegrationUtils } from '@/services/IntegrationUtilsService/IntegrationUtilsService';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import {
  Plus,
  RotateCw,
  Search,
  List,
  LayoutGrid,
  FileText,
} from 'lucide-react';
import { Button, ButtonGroup, Select, TextField, Typography } from '@lm-org/rds';

export interface Options {
  id: string;
  name: string;
}

const IntegrationComponent: React.FC = () => {
  // State declarations

  const [showListView, setShowListView] = useState<'list' | 'grid'>('list');
  const [data, setData] = useState<any[]>([]);
  const [integrationName, setIntegrationName] = useState<any[]>([]);
  const [partnerName, setPartnerName] = useState<any[]>([]);
  const [config, setConfig] = useState<any>({});
  const [cfgOpt, setCfgOpt] = useState<any>({});
  const [inputFieldValue, setInputFieldValue] = useState<any[]>([]);
  const [dataCollection, setDataCollection] = useState<any[]>([]);
  const [searchValue, setSearchValue] = useState('');
  const [refresh, setRefresh] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [enumData, setEnumData] = useState<any>({});
  const [partnerNameOptions, setPartnerNameOptions] = useState<Options[]>([]);
  const [integrationNameOptions, setIntegrationNameOptions] = useState<
    Options[]
  >([]);
  const [templateNameOptions, setTemplateNameOptions] = useState<Options[]>([]);
  const [connectionNameOptions, setConnectionNameOptions] = useState<Options[]>(
    []
  );
  const [rcxProcessOptions, setRcxProcessOptions] = useState<Options[]>([]);
  const [rcxStatusOptions, setRcxStatusOptions] = useState<Options[]>([]);

  const pageName = 'integrations';

  // Hook instances
  const navigate = useAppNavigate();
  const location = useLocation();
  const service = useService();
  const utils = useUtils();
  const uiConfig = useUiConfig();
  const integrationUtils = useIntegrationUtils();
  const integrationsService = useIntegrations();
  const connectionsService = useConnections();
  const authService = useAuth();
  const programsService = usePrograms();
  const partnersService = usePartners();
  const templatesService = useTemplates();
  const alertService = useSnackbar();
  const [viewStyle, setViewStyle] = useState<'table' | 'grid'>(
    localStorage.getItem('dashboardTableView') === 'false' ? 'grid' : 'table'
  );
  const ViewOptions = [
    {
      value: 'list',
      label: <List aria-label="list view" />,
    },
    {
      value: 'grid',
      label: <LayoutGrid aria-label="grid view" />,
    },
  ];

  // Integration confirmation handler
  const integrationConfirm = async (type: string, row: any) => {
    try {
      await integrationUtils.integrationConfirm(type, row);
      await getListData();
    } catch (error) {
      console.error('Error in integrationConfirm:', error);
      alertService.errorAlert('Error processing your request');
    }
  };

  const handleConfirmationWithData = async (row: any, name: string) => {
    try {
      await integrationUtils.confirmationWithData(row, name, getListData);
    } catch (error) {
      console.error('Error in confirmationWithData:', error);
    }
  };

  // Handlers for data operations
  const getDataHandler = {
    copyIntegration: (row: any) => {
      integrationUtils.copyIntegration(row, getRefreshData);
    },
    runOnceIntegration: integrationUtils.runOnceIntegration,
    editIntegration: integrationUtils.editIntegration,
    deleteIntegration: (row: any) => {
      deleteIntegration(row);
    },
    resumeIntegration: (row: any) => {
      resumeIntegration(row);
    },
    pauseIntegration: (row: any) => {
      pauseIntegration(row);
    },
    publishIntegration: (row: any) => {
      publishIntegration(row);
    },
    unpublishIntegration: (row: any) => {
      unpublishIntegration(row);
    },
    uploadFile: integrationUtils.uploadFile,
  };

  // Initialize component
  useEffect(() => {
    const initialize = async () => {
      try {
        // Get view preference from service
        const viewState = service.getComponentView('integrationListView');
        setShowListView(viewState ? 'list' : 'grid');

        // Get UI configuration
        const configData =
          (await uiConfig.getListViewConfig('integrations')) || {};
        configData.filters = utils.getPageFilters(pageName) || {};
        setRefresh(configData?.refresh ?? false);
        setCfgOpt(configData.filterOptions || {});

        // Initialize filters
        setConfig((prevConfig: any) => ({
          ...prevConfig,
          filters: utils.getPageFilters(pageName) || {},
        }));
        setSearchValue(configData.filters?.searchValue || '');
        setConfig(configData);

        // Load data
        await getData();
      } catch (error) {
        console.error('Error initializing:', error);
        alertService.errorAlert('Error initializing page');
      }
    };

    initialize();
  }, []);

  useEffect(() => {
    if (config && config?.filters && Object.keys(config?.filters)) {
      utils.filterListData(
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

  const getFilterData = async () => {
    const query = {
      query: JSON.stringify({
        type: { $in: ['RCXProcess', 'IntegrationStatus'] },
        lang: 'en',
      }),
      select: 'label,type,value',
    };

    try {
      const enums: any = await programsService.getEnums(query);
      const newEnumData = { ...enumData };

      for (const x of enums) {
        if (!newEnumData[x.type]) {
          newEnumData[x.type] = [];
        }
        newEnumData[x.type].push(x);
      }

      setEnumData(newEnumData);

      getDropDownEnums(newEnumData.RCXProcess, 'RCX Process');
      getDropDownEnums(newEnumData.IntegrationStatus, 'Status');

      const allPartners: any = await partnersService.getPartners({});
      getPartnersOptions(allPartners);
    } catch (err: any) {
      alertService.errorAlert(
        err?.errorMessage ||
        err?.response?.data?.message ||
        sharedConstants.defaultErrorMessage
      );
    }
  };

  const getRcxprocessLabels = (rcxData: any) => {
    if (!rcxData || !data) return;

    const updatedData = [...data];
    updatedData.forEach(item => {
      if (item?.template?.rcxProcess) {
        const matchingEnum = rcxData?.find(
          (enumItem: any) => enumItem.value === item.template.rcxProcess
        );
        if (matchingEnum) {
          item.template.rcxProcess = matchingEnum.label;
        }
      }
    });

    setData(updatedData);
  };

  const getListData = async () => {
    try {
      setIsLoading(true);
      const userDetail = await authService.getUser();
      const partner = userDetail.partner || '';

      const query: any = {
        populate: JSON.stringify([
          { path: 'updatedBy', select: 'login' },
          { path: 'program' },
          { path: 'template' },
          { path: 'partner', select: 'name' },
        ]),
      };

      if (partner) {
        query.query = JSON.stringify({ partner });
      }

      if (config?.queryOptions?.sort) {
        query.sort = JSON.stringify(config.queryOptions.sort);
      }

      // console.log("Fetching integrations with query:", query);
      const result = await integrationsService.getIntegrations(query);
      // console.log("Received integration data:", result);

      if (!result || !Array.isArray(result)) {
        console.warn('Invalid data format received:', result);
        setData([]);
        setDataCollection([]);
        return;
      }

      // Store the raw data first
      setDataCollection([...result]);

      // Process RCX labels if we have the enum data
      if (enumData?.RCXProcess) {
        const processedData = [...result];
        processedData.forEach(item => {
          if (item?.template?.rcxProcess) {
            const matchingEnum = enumData.RCXProcess?.find(
              (enumItem: any) => enumItem.value === item.template.rcxProcess
            );
            if (matchingEnum) {
              item.template.rcxProcess = matchingEnum.label;
            }
          }
        });
        setData(processedData);
      } else {
        setData([...result]);
      }

      // Get template options for filters
      await getTemplatesOptions();

      // Apply filters after data is set
      // setTimeout(() => {
      //   filterData();
      // }, 0);
    } catch (err: any) {
      console.error('Error in getListData:', err);
      alertService.errorAlert(
        err?.errorMessage ||
        err?.response?.data?.message ||
        sharedConstants.defaultErrorMessage
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getData = async () => {
    try {
      await getFilterData();
      await getConnections();
      await getListData();

      // Check for state params
      if (location.state?.properties?.template) {
        setSearchValue(location.state?.properties?.name || '');
        setInputFieldValue(location.state?.filter?.option || []);

        handleChange({
          input: location.state?.filter?.option,
          fieldName: location.state?.filter?.value,
        });

        // Clear state
        window.history.replaceState({ properties: {} }, '');
      } else {
        filterData();
      }
    } catch (err: any) {
      console.error('Error getting data:', err);
      alertService.errorAlert(
        err?.errorMessage ||
        err?.response?.data?.message ||
        'Error loading data'
      );
    }
  };

  const getConnections = async () => {
    try {
      const s3Data: any = await connectionsService.getConnections({type: 's3'}, {});
      const sftpData: any = await connectionsService.getConnections({type: 'sftp'}, {});

      const connections = [...s3Data, ...sftpData].map(obj => {
        return { id: obj._id, name: obj.name };
      });

      setConnectionNameOptions(connections);
    } catch (err: any) {
      alertService.errorAlert(
        err?.errorMessage ||
        err?.response?.data?.message ||
        sharedConstants.defaultErrorMessage
      );
    }
  };

  const getTemplatesOptions = async () => {
    try {
      const query = JSON.stringify({ status: 'Published' });
      const templates: any =
        (await templatesService.getTemplates({
          query,
          select: 'name,partner,template,rcxProcess',
        })) || [];

      const options = templates.map((x: any) => {
        return { name: x.name, id: x._id };
      });

      setTemplateNameOptions(options);
      setConfig((prev: any) => ({ ...prev, Template: options }));
    } catch (err) {
      console.error('Error fetching templates:', err);
    }
  };

  const getPartnersOptions = (partners: any[]) => {
    const options = partners.map(p => {
      return { name: p.name, id: p._id };
    });

    setPartnerNameOptions(options);
    setConfig((prev: any) => ({ ...prev, Partner: options }));
  };

  const getDropDownEnums = (enums: any[], enumName: string) => {
    if (!enums) return;

    const options = enums.map(e => {
      return { name: e.label, id: e._id };
    });

    setConfig((prev: any) => ({ ...prev, [enumName]: options }));
  };

  const viewGrid = () => {
    service.setComponentView('integrationListView', false);
    setShowListView('grid');
  };

  const viewList = () => {
    service.setComponentView('integrationListView', true);
    setShowListView('list');
  };

  const handleViewChange = (newView: string | string[]) => {
    if (newView === 'grid') {
      viewGrid();
    } else {
      viewList();
    }
  };

  const publishIntegration = async (row: any) => {
    try {
      await integrationUtils.publishIntegrationConfirm(row, {
        confirmation: integrationConfirm,
      });
    } catch (error) {
      console.error('Error publishing integration:', error);
      alertService.errorAlert('Error publishing integration');
    }
  };

  const deleteIntegration = (row: any) => {
    try {
      integrationUtils.deleteIntegrationConfirm(row, {
        confirmation: integrationConfirm,
      });
    } catch (error) {
      console.error('Error deleting integration:', error);
      alertService.errorAlert('Error deleting integration');
    }
  };

  const unpublishIntegration = async (row: any) => {
    try {
      await integrationUtils.unpublishIntegrationConfirm(row, {
        confirmation: integrationConfirm,
      });
    } catch (error) {
      console.error('Error unpublishing integration:', error);
      alertService.errorAlert('Error unpublishing integration');
    }
  };

  const resumeIntegration = async (row: any) => {
    try {
      await integrationUtils.resumeIntegrationConfirm(row, {
        confirmation: integrationConfirm,
      });
    } catch (error) {
      console.error('Error resuming integration:', error);
      alertService.errorAlert('Error resuming integration');
    }
  };

  const pauseIntegration = async (row: any) => {
    try {
      await integrationUtils.pauseIntegrationConfirm(row, {
        confirmation: integrationConfirm,
      });
    } catch (error) {
      console.error('Error pausing integration:', error);
      alertService.errorAlert('Error pausing integration');
    }
  };

  const getRefreshData = async () => {
    try {
      await getListData();
    } catch (error) {
      console.error('Error refreshing data:', error);
      alertService.errorAlert('Error refreshing data');
    }
  };

  const filterData = () => {
    try {
      if (
        !dataCollection ||
        !Array.isArray(dataCollection) ||
        dataCollection.length === 0
      ) {
        console.warn('Data collection is empty or not an array');
        return;
      }

      // Start with full dataset
      let filteredData = [...dataCollection];

      // Apply selection filters (from dropdown selections)
      const inputValuesCollection = [
        ...(partnerName || []),
        ...(integrationName || []),
      ];

      if (inputValuesCollection.length > 0) {
        filteredData = filteredData.filter(el => {
          const nameMatch =
            integrationName.length === 0 ||
            (el.name && inputValuesCollection.includes(el.name));

          const partnerMatch =
            partnerName.length === 0 ||
            (el.partner?.name &&
              inputValuesCollection.includes(el.partner.name));

          return nameMatch && partnerMatch;
        });
      }

      // Apply search filter
      if (searchValue && searchValue.length > 0) {
        const searchLower = searchValue.toLowerCase();
        filteredData = filteredData.filter(
          el =>
            (el.name && el.name.toLowerCase().includes(searchLower)) ||
            (el.description &&
              el.description.toLowerCase().includes(searchLower))
        );
      }

      // Apply config filters
      if (config.filters && Object.keys(config.filters).length > 0) {
        Object.entries(config.filters).forEach(([fieldName, filterValues]) => {
          if (
            filterValues &&
            Array.isArray(filterValues) &&
            filterValues.length > 0
          ) {
            filteredData = filteredData.filter(item => {
              // Handle nested objects with dot notation
              if (fieldName.includes('.')) {
                const parts = fieldName.split('.');
                let value = item;
                for (const part of parts) {
                  if (!value) return false;
                  value = value[part];
                }
                return filterValues.includes(value);
              }
              return filterValues.includes(item[fieldName]);
            });
          }
        });
      }

      // console.log("Filtered data length:", filteredData.length);
      setData(filteredData);
    } catch (error) {
      console.error('Error filtering data:', error);
    }
  };

  const onIntegrationNameChange = (inputValue: any[]) => {
    try {
      const names = inputValue.map(el => el.name);
      setIntegrationName(names);
      filterData();
    } catch (error) {
      console.error('Error handling integration name change:', error);
    }
  };

  const handleChange = (options: any) => {
    utils.onChange(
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
    utils.resetPageFilters(pageName);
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

  // Function to sort object entries (same as Angular's originalOrder pipe)
  const originalOrder = () => 0;

  // Check if user has create permissions
  const hasCreatePermissions = utils.checkPerms({ FX_Integration: ['create'] });

  // Render component
  return (
    <>
      {/* Header */}
      <div className="border-b border-gray-200 flex justify-between items-center bg-[--md-sys-color-surface-container-lowest] min-h-[5.3rem]">
        <div className="p-6">
          <Typography variant="headline-medium" className = "host-text-font-semibold" as="h3">Integrations</Typography>
        </div>
        <div className="p-6">
          {hasCreatePermissions && (
            <Button
              variant="filled"
              leftIcon={<Plus className="w-5 h-5" />}
              onClick={() => {
                navigate('/integrations/create');
              }}
              aria-label="Create Integrations "
            >
              Create New
            </Button>
          )}
        </div>
      </div>

      {/* Main Content Panel */}
      <div className="mx-auto px-6 py-8">
        <div className="bg-[--md-sys-color-surface-container-lowest] border border-gray-200 rounded-[4px] overflow-hidden">
          {/* Search and View Toggle Section */}
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-end">
              {/* Search Input */}
              <div className="w-full lg:flex-1 sm:max-w-sm md:max-w-sm lg:max-w-sm">
                <TextField
                  label=""
                  id="integrationSearch"
                  type="text"
                  placeholder={
                    config.searchPlaceholder ??
                    'Search by Integration Name or Description'
                  }
                  onChange={e => {
                    setSearchValue(e.target.value);
                    setConfig((prev: any) => ({
                      ...prev,
                      filters: { ...prev.filters, searchValue: e.target.value },
                      searchValue: e.target.value,
                    }));
                    handleChange({ input: e.target.value });
                  }}
                  value={searchValue}
                  prefix={<Search className="h-5 w-5 text-gray-400" />}
                  className="w-full"
                />
              </div>

              {/* View Toggle */}
              <div className="w-full lg:w-auto flex sm:justify-start lg:justify-end">
                <ButtonGroup
                className="btn-group"
                  value={showListView}
                  onChange={handleViewChange}
                  variant="outlined"
                  options={ViewOptions}
                />
              </div>
            </div>
          </div>

          {/* Filters Section */}
          <div className="px-4 py-4 md:py-5 border-b border-gray-200">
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
                              placeholder={`Select ${item.label}`}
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
              <div className="flex gap-3 flex-shrink-0 items-center xl:pt-6">
                {refresh && (
                  <Button
                    variant="outlined"
                    size="icon"
                    iconShape="square"
                    iconVariant='outlined'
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

          {/* Content Section */}
          <div>
            {showListView === 'grid' ? (
              /* Grid View */
              <IntegrationGrid data={data} handler={getDataHandler} />
            ) : (
              /* List View */
              <div className="">
                <div className="overflow-hidden">
                  <IntegrationList
                    key={`integration-list-${data.length}`}
                    data={data}
                    config={config}
                    handler={getDataHandler}
                    isLoading={isLoading}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default IntegrationComponent;
