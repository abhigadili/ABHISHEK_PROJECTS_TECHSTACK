import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

// Icons

// Components
import IntegrationGrid from './IntegrationGrid';
import IntegrationList from './IntegrationList';
import DropDownWithSearch from '@/components/common/DropDownWithSearch/DropDownWithSearch';

// Services
import { useUtils } from '@/services/utils/useUtils';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useIntegrations } from '@/services/integrations/useIntegrations';
import { useConnections } from '@/services/connections/useConnections';
import { useAuth } from '@/services/auth/useAuth';
import { usePrograms } from '@/services/programs/usePrograms';
import { usePartners } from '@/services/partners/usePartners';
import { useTemplates } from '@/services/templates/useTemplates';
import { useAlert } from '@/services/alert/useAlert';

// Constants
import { sharedConstants } from '@/constants/shared-constants';
import { useService } from '@/services/service';
import { useIntegrationUtils } from '@/services/IntegrationUtilsService/IntegrationUtilsService';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { Plus, RotateCw, Search } from 'lucide-react';

export interface Options {
  id: string;
  name: string;
}

const IntegrationComponent: React.FC = () => {
  // State declarations
  const [showListView, setShowListView] = useState(true);
  const [data, setData] = useState<any[]>([]);
  const [integrationName, setIntegrationName] = useState<any[]>([]);
  const [partnerName, setPartnerName] = useState<any[]>([]);
  const [config, setConfig] = useState<any>({});
  const [cfgOpt, setCfgOpt] = useState<any>({});
  const [inputFieldValue, setInputFieldValue] = useState<any[]>([]);
  const [dataCollection, setDataCollection] = useState<any[]>([]);
  const [searchValue, setSearchValue] = useState('');
  const [refresh, setRefresh] = useState(false);
  const [enumData, setEnumData] = useState<any>({});
  const [partnerNameOptions, setPartnerNameOptions] = useState<Options[]>([]);
  const [integrationNameOptions, setIntegrationNameOptions] = useState<Options[]>([]);
  const [templateNameOptions, setTemplateNameOptions] = useState<Options[]>([]);
  const [connectionNameOptions, setConnectionNameOptions] = useState<Options[]>([]);
  const [rcxProcessOptions, setRcxProcessOptions] = useState<Options[]>([]);
  const [rcxStatusOptions, setRcxStatusOptions] = useState<Options[]>([]);

  const pageName = 'integrations';

  // Hook instances
  const navigate = useNavigate();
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

  // Integration confirmation handler
  const integrationConfirm = async (type: string, row: any) => {
    try {
      await integrationUtils.integrationConfirm(type, row);
      await getListData();
    } catch (error) {
      console.error("Error in integrationConfirm:", error);
      alertService.errorAlert("Error processing your request");
    }
  };

  const handleConfirmationWithData = async (row: any, name: string) => {
    try {
      await integrationUtils.confirmationWithData(row, name, getListData);
    } catch (error) {
      console.error("Error in confirmationWithData:", error);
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
    }
  };

  // Initialize component
  useEffect(() => {
    const initialize = async () => {
      try {
        // Get view preference from service
        const viewState = service.getComponentView('integrationListView');
        setShowListView(viewState !== false);

        // Get UI configuration
        const configData = await uiConfig.getListViewConfig('integrations') || {};
        configData.filters = utils.getPageFilters(pageName) || {};
        setRefresh(configData?.refresh ?? false);
        setCfgOpt(configData.filterOptions || {});

        // Initialize filters
        setConfig((prevConfig: any) => ({
          ...prevConfig,
          filters: utils.getPageFilters(pageName) || {}
        }));
        setSearchValue(configData.filters?.searchValue || '');
        setConfig(configData);

        // Load data
        await getData();
      } catch (error) {
        console.error("Error initializing:", error);
        alertService.errorAlert("Error initializing page");
      }
    };

    initialize();
  }, []);

  useEffect(() => {
      if (config && config?.filters && Object.keys(config?.filters)) {
          utils.filterListData({
          data: data,
          dataCollection: dataCollection,
          config,
          pageName,
          searchValue,
        }, setData);
        }
    }
    , [dataCollection, config.filters]);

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
        (err?.errorMessage) || sharedConstants.defaultErrorMessage
      );
    }
  };

  const getRcxprocessLabels = (rcxData: any) => {
    if (!rcxData || !data) return;

    const updatedData = [...data];
    updatedData.forEach((item) => {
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
        console.warn("Invalid data format received:", result);
        setData([]);
        setDataCollection([]);
        return;
      }

      // Store the raw data first
      setDataCollection([...result]);

      // Process RCX labels if we have the enum data
      if (enumData?.RCXProcess) {
        const processedData = [...result];
        processedData.forEach((item) => {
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
      console.error("Error in getListData:", err);
      alertService.errorAlert(
        (err?.errorMessage) || sharedConstants.defaultErrorMessage
      );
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
      console.error("Error getting data:", err);
      alertService.errorAlert(
        (err?.errorMessage) || "Error loading data"
      );
    }
  };

  const getConnections = async () => {
    try {
      const s3Data: any = await connectionsService.getConnections('s3', {});
      const sftpData: any = await connectionsService.getConnections('sftp', {});

      const connections = [...s3Data, ...sftpData].map((obj) => {
        return { id: obj._id, name: obj.name };
      });

      setConnectionNameOptions(connections);
    } catch (err: any) {
      alertService.errorAlert(
        (err?.errorMessage) || sharedConstants.defaultErrorMessage
      );
    }
  };

  const getTemplatesOptions = async () => {
    try {
      const query = JSON.stringify({ status: 'Published' });
      const templates: any = await templatesService.getTemplates({ query, select: 'name' }) || [];

      const options = templates.map((x: any) => {
        return { name: x.name, id: x._id };
      });

      setTemplateNameOptions(options);
      setConfig((prev: any) => ({ ...prev, 'Template': options }));
    } catch (err) {
      console.error("Error fetching templates:", err);
    }
  };

  const getPartnersOptions = (partners: any[]) => {
    const options = partners.map((p) => {
      return { name: p.name, id: p._id };
    });

    setPartnerNameOptions(options);
    setConfig((prev: any) => ({ ...prev, 'Partner': options }));
  };

  const getDropDownEnums = (enums: any[], enumName: string) => {
    if (!enums) return;

    const options = enums.map((e) => {
      return { name: e.label, id: e._id };
    });

    setConfig((prev: any) => ({ ...prev, [enumName]: options }));
  };

  const viewGrid = () => {
    service.setComponentView('integrationListView', false);
    setShowListView(false);
  };

  const viewList = () => {
    service.setComponentView('integrationListView', true);
    setShowListView(true);
  };

  const publishIntegration = async (row: any) => {
    try {
      await integrationUtils.publishIntegrationConfirm(row, {
        confirmation: integrationConfirm
      });
    } catch (error) {
      console.error("Error publishing integration:", error);
      alertService.errorAlert("Error publishing integration");
    }
  };

  const deleteIntegration = (row: any) => {
    try {
      integrationUtils.deleteIntegrationConfirm(row, {
        confirmation: integrationConfirm
      });
      getRefreshData();
    } catch (error) {
      console.error("Error deleting integration:", error);
      alertService.errorAlert("Error deleting integration");
    }
  };

  const unpublishIntegration = async (row: any) => {
    try {
      await integrationUtils.unpublishIntegrationConfirm(row, {
        confirmation: integrationConfirm
      });
    } catch (error) {
      console.error("Error unpublishing integration:", error);
      alertService.errorAlert("Error unpublishing integration");
    }
  };

  const resumeIntegration = async (row: any) => {
    try {
      await integrationUtils.resumeIntegrationConfirm(row, {
        confirmation: integrationConfirm
      });
    } catch (error) {
      console.error("Error resuming integration:", error);
      alertService.errorAlert("Error resuming integration");
    }
  };

  const pauseIntegration = async (row: any) => {
    try {
      await integrationUtils.pauseIntegrationConfirm(row, {
        confirmation: integrationConfirm
      });
    } catch (error) {
      console.error("Error pausing integration:", error);
      alertService.errorAlert("Error pausing integration");
    }
  };

  const getRefreshData = async () => {
    try {
      await getListData();
    } catch (error) {
      console.error("Error refreshing data:", error);
      alertService.errorAlert("Error refreshing data");
    }
  };

  const filterData = () => {
    try {

      if (!dataCollection || !Array.isArray(dataCollection) || dataCollection.length === 0) {
        console.warn("Data collection is empty or not an array");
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
        filteredData = filteredData.filter((el) => {
          const nameMatch = integrationName.length === 0 ||
            (el.name && inputValuesCollection.includes(el.name));

          const partnerMatch = partnerName.length === 0 ||
            (el.partner?.name && inputValuesCollection.includes(el.partner.name));

          return nameMatch && partnerMatch;
        });
      }

      // Apply search filter
      if (searchValue && searchValue.length > 0) {
        const searchLower = searchValue.toLowerCase();
        filteredData = filteredData.filter(
          (el) =>
            (el.name && el.name.toLowerCase().includes(searchLower)) ||
            (el.description && el.description.toLowerCase().includes(searchLower))
        );
      }

      // Apply config filters
      if (config.filters && Object.keys(config.filters).length > 0) {
        Object.entries(config.filters).forEach(([fieldName, filterValues]) => {
          if (filterValues && Array.isArray(filterValues) && filterValues.length > 0) {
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
      console.error("Error filtering data:", error);
    }
  };

  const onIntegrationNameChange = (inputValue: any[]) => {
    try {
      const names = inputValue.map((el) => el.name);
      setIntegrationName(names);
      filterData();
    } catch (error) {
      console.error("Error handling integration name change:", error);
    }
  };

  const handleChange = (options: any) => {
    utils.onChange({
      config,
      searchValue,
      dataCollection,
      pageName,
      data
    }, options, true, setData);
  };

  const resetFilters = () => {
    setSearchValue('');
    setConfig((prev: any) => ({ ...prev, filters: {} }));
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
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="flex justify-between items-center">
          <div className="text-2xl font-semibold py-7 px-6 text-gray-900">Integrations</div>
          <div className="px-6 py-6">
            {hasCreatePermissions && (
              <button
                className="bg-[#0b4a87] hover:bg-[#093a6b] text-[#ffffff] px-4 py-2 rounded flex items-center"
                onClick={() => {
                  console.log("Navigating to create integration");
                  navigate('/integrations/create');
                }}
              >
                <Plus className="h-5 w-5 mr-2" />
                Create New
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Panel */}
      <div className="p-6 md:p-8">
        <div className="bg-white border border-gray-200 rounded-md shadow-sm">
          <div className="table-filter-section">
            {/* Search and View Toggle */}
            <div className="flex flex-wrap justify-between items-center p-4 border-b border-gray-200">
              <div className="flex items-center justify-end w-full gap-4">
                {/* Search Input */}
                <div className="relative flex-grow max-w-md">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="search"
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Search by Integration Name or Description"
                    onChange={(e) => {
                      setSearchValue(e.target.value);
                      setConfig((prev: any) => ({
                          ...prev,
                          filters: { ...prev.filters, searchValue: e.target.value },
                          searchValue: e.target.value
                        }));
                        handleChange({ input: e.target.value });
                    }}
                    value={searchValue}
                  />
                </div>

                {/* List/Grid Toggle */}
                <div className="inline-flex rounded-md shadow-sm">
                  <button
                    type="button"
                    onClick={viewList}
                    className={`relative inline-flex items-center px-3 py-2 rounded-l-md border ${showListView
                        ? 'bg-blue-50 border-blue-300 text-blue-700'
                        : 'bg-white border-gray-300 text-gray-700'
                      } text-sm font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500`}
                  >
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={viewGrid}
                    className={`relative inline-flex items-center px-3 py-2 rounded-r-md border ${!showListView
                        ? 'bg-blue-50 border-blue-300 text-blue-700'
                        : 'bg-white border-gray-300 text-gray-700'
                      } text-sm font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500`}
                  >
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5z" />
                      <path d="M5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5z" />
                      <path d="M11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5z" />
                      <path d="M11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Filters Section */}
            <div className="flex flex-wrap items-center p-5 border-b border-gray-200">
              <div className="flex flex-wrap flex-grow gap-4">
                {Object.entries(cfgOpt || {}).map(([key, item]: [string, any]) => (
                  <div
                    key={key}
                    className={`w-full sm:w-1/2 md:w-1/3 lg:w-1/5 pr-4 ${item.class === 'small-dropdown' ? 'lg:w-[18%]' :
                      item.class === 'big-dropdown' ? 'lg:w-[23%]' : ''
                      }`}
                  >
                    <DropDownWithSearch
                      placeHolder={item.placeholder}
                      placeHolderSearchBox={item.searchplaceholder}
                      label={item.label}
                      multiple={true}
                      selectBoxOptions={config[item.label]}
                      selectedValue={selectedValues[item.field]}
                      fieldName={item.field}
                      onValueChange={(options: any) => handleChange(options)}
                    />
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 mt-4 lg:mt-0 ml-auto">
                {refresh && (
                  <button
                    className="inline-flex items-center p-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    onClick={getRefreshData}
                    aria-label="Refresh"
                  >
                    <RotateCw className="h-4 w-4 text-gray-500" />
                  </button>
                )}
                <button
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  onClick={resetFilters}
                >
                  Reset Filters
                </button>
              </div>
            </div>
          </div>

          {/* Content Section - Grid or List */}
          <div className="p-4">
            {!showListView ? (
              <IntegrationGrid
                data={data}
                handler={getDataHandler}
              />
            ) : (
              <div>
                {data.length === 0 ? (
                  <div className="py-12 text-center text-gray-500">
                    No integrations found. Try adjusting your filters.
                  </div>
                ) : (
                  <IntegrationList
                    key={`integration-list-${data.length}`}
                    data={data}
                    config={config}
                    handler={getDataHandler}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntegrationComponent;