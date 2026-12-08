import { useState, useEffect } from 'react';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import { Plus, Search, RotateCw } from 'lucide-react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { usePartners } from '@/services/partners/usePartners';
import { usePrograms } from '@/services/programs/usePrograms';
import { useUtils } from '@/services/utils/useUtils';
import { ConfirmationDialog } from '@/components/common';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import PartnerList from './PartnerList';
import { sharedConstants } from '@/constants';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { Button, Select, TextField, Typography } from '@lm-org/rds';

const Partner = () => {
  const navigate = useAppNavigate();
  const uiConfigService = useUiConfig();
  const { errorAlert, successAlert } = useSnackbar();
  const partnersService = usePartners();
  const { getEnums } = usePrograms();
  const { onChange, filterListData, resetPageFilters, checkPerms } = useUtils();
  const matDialog = useMatDialog();
  const utilsService = useUtils();

  const [data, setData] = useState<any>([]);
  const [config, setConfig] = useState<any>({});
  const [cfgOpt, setCfgOpt] = useState<any>({});
  const [dataCollection, setDataCollection] = useState<any>([]);
  const [searchValue, setSearchValue] = useState('');
  const [refresh, setRefresh] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const pageName = 'partners';

  const getDataHandler = {
    delete: handleDelete,
    edit: handleEdit,
    editUser: handleEditUser,
    deleteUser: handleDeleteUser,
  };

  useEffect(() => {
    const initialize = async () => {
      const configData =
        (await uiConfigService.getListViewConfig('partners')) || {};
      configData.filters = utilsService.getPageFilters(pageName);
      setConfig(configData);
      setCfgOpt(configData.filterOptions);
      setSearchValue(configData.filters?.searchValue || '');
      setRefresh(configData?.refresh ?? false);
      await getData();
    };
    initialize();
  }, []);

  useEffect(() => {
    if (config?.filters && Object.keys(config.filters).length > 0) {
      filterListData(
        {
          data: data,
          dataCollection,
          config: config,
          pageName,
          searchValue,
          title: 'Partner',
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
  }, [config.filters, dataCollection, config.filterOptions]);

  const getData = async () => {
    await getFilterData();
    await getListData();
  };

  const getRefreshData = async () => {
    await getListData();
  };

  const getFilterData = async () => {
    try {
      const query = {
        query: JSON.stringify({
          type: 'PartnerType',
          lang: 'en',
        }),
        select: 'label,value',
      };
      const enums = await getEnums(query);
      getDropDownEnums(enums);
    } catch (err: any) {
      errorAlert(
        err?.errorMessage ||
        err?.response?.data?.message ||
        sharedConstants.defaultErrorMessage
      );
    }
  };

  const getListData = async () => {
    try {
      setIsLoading(true);
      const partnerData = await callHandler();
      const configWithSearch = {
        ...config,
        filters: {
          ...config.filters,
          searchValue: searchValue || '',
        },
      };
      filterListData(
        {
          data: partnerData,
          dataCollection: partnerData,
          config: configWithSearch,
          pageName,
          searchValue,
          title: 'Partner',
        },
        setData
      );
    } catch (err: any) {
      errorAlert(
        err?.errorMessage ||
        err?.response?.data?.message ||
        sharedConstants.defaultErrorMessage
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getDropDownEnums = (enums: any) => {
    const options = enums.map((e: any) => {
      return { name: e.value, id: e._id };
    });
    setConfig((prev: any) => ({ ...prev, 'Partner Type': options }));
  };

  const getUpdatedByOptions = (partnerData: any) => {
    const updatedOptions: any = [];
    for (const partner of partnerData) {
      if (partner.updatedBy?.login) {
        const exists = updatedOptions.some(
          (option: any) => option.name === partner.updatedBy.login
        );
        if (!exists) {
          updatedOptions.push({
            name: partner.updatedBy.login,
            id: partner.updatedBy._id,
          });
        }
      }
    }
    setConfig((prev: any) => ({ ...prev, 'Last Updated By': updatedOptions }));
  };

  const getPartnerNameOptions = (partners: any) => {
    const options = partners.map((p: any) => {
      return { name: p.name, id: p._id };
    });
    setConfig((prev: any) => ({ ...prev, Partner: options }));
  };

  const createPartner = () => {
    navigate('/partners/create');
  };

  function handleEdit(row: any) {
    navigate(`/partners/edit/${row._id}`);
  }

  function handleDelete(row: any) {
    openDialog({
      data: row,
      schema: 'Delete Partner',
      content: `Are you sure that you want to delete <strong>${row.name}</strong>?`,
      confirmButton: 'Yes, Delete',
      cancelButton: 'No',
      confirmation: () => confirmationDialog(row),
    });
  }

  const confirmationDialog = async (row: any) => {
    try {
      await partnersService.deletePartner(row);
      successAlert('Partner deleted successfully');
      getListData();
    } catch (err: any) {
      errorAlert(err?.response?.data?.message || 'Cannot delete partner');
    }
  };

  function handleEditUser(row: any) {
    navigate(`/users/edit/${row._id}`, { state: { element: { row } } });
  }

  function handleDeleteUser(row: any) {
    openDialog({
      data: row,
      schema: 'Delete User',
      content: `Are you sure that you want to delete <strong>${row.login}</strong>?`,
      confirmButton: 'Yes, Delete',
      cancelButton: 'No',
      confirmation: () => confirmationDialogUser(row),
    });
  }

  const confirmationDialogUser = async (row: any) => {
    try {
      await partnersService.deleteUser(row);
      successAlert('User deleted successfully');
      getListData();
    } catch (err: any) {
      errorAlert(err?.response?.data?.message || 'Cannot delete user');
    }
  };

  const handleChange = (options: any) => {
    onChange(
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
        ['selected ' + (item as any).label]: [],
      }));
    });
    setData(dataCollection);
    resetPageFilters(pageName);
  };

  const callHandler = async () => {
    const params: Record<string, string> = {
      populate: JSON.stringify([
        { path: 'updatedBy', select: 'login' },
        { path: 'program' },
      ]),
    };
    if (config?.queryOptions?.sort) {
      try {
        params.sort = JSON.stringify(config.queryOptions.sort);
      } catch (error) {
        console.error('Failed to stringify sort options', error);
      }
    }
    try {
      const partnerData = await partnersService.getPartners(params);
      setData(partnerData);
      setDataCollection(partnerData);
      getUpdatedByOptions(partnerData);
      getPartnerNameOptions(partnerData);
      return partnerData;
    } catch (err) {
      console.error('Error fetching partner data', err);
    }
  };

  const openDialog = (props: {}) => {
    matDialog.open({
      component: ConfirmationDialog,
      data: props,
    });
  };

  return (
    <>
      <div className="border-b border-gray-200 flex justify-between items-center bg-[--md-sys-color-surface-container-lowest] min-h-[5.3rem]">
        <div className="p-6">
          <Typography variant="headline-medium" className = "host-text-font-semibold" as="h3">Partners</Typography>
        </div>
        <div className="p-6">
          {checkPerms({ FX_Partner: ['create'] }) && (
            <Button
              variant="filled"
              leftIcon={<Plus  className="w-5 h-5" />}
              onClick={createPartner}
              aria-label="Create Partner"
            >
              Create New
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col">
        {/* Panel Content */}
        <div className="px-6 py-8">
          <div className="bg-[--md-sys-color-surface-container-lowest] border border-gray-200 rounded-[4px]">
            {/* Search Section */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex justify-end w-full">
                <div className="relative flex-grow max-w-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <TextField
                    type="text"
                    id="partnersSearch"
                    label=""
                    placeholder="Search by Partner Name"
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
                  />
                </div>
              </div>
            </div>
            {/* Filter Section */}
            <div className="border-b border-gray-200">
              <div className="px-4 py-4 md:py-5">
                <div className="flex flex-col xl:flex-row xl:items-stretch gap-4 xl:gap-6">
                  <div className="flex-1">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 lg:gap-3">
                      {cfgOpt &&
                        Object.entries(cfgOpt || {}).map(
                          ([key, item]: [string, any], index) => (
                            <div
                              key={index}
                              className={`col-span-1 w-full min-w-0`}>
                              <Select
                                id={item.field}
                                label={item.label}
                                multiple
                                searchable
                                placeholder={item.placeholder || `Select ${item.label}`}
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
                          )
                        )}

                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0 xl:pt-6">
                    {refresh && (
                      <Button
                        size="icon"
                        iconVariant="outlined"
                        iconShape="square"
                        variant="outlined"
                        onClick={getRefreshData}
                      >
                        <RotateCw />
                      </Button>
                    )}
                    <Button variant="outlined" onClick={resetFilters}>
                      Reset Filters
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            {/* Partner List */}
            <PartnerList data={data} config={config} handler={getDataHandler} isLoading={isLoading} />
          </div>
        </div>
      </div>
    </>
  );
};

export default Partner;
