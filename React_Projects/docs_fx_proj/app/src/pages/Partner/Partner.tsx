import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, RotateCw } from 'lucide-react';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { usePartners } from '@/services/partners/usePartners';
import { usePrograms } from '@/services/programs/usePrograms';
import { useUtils } from '@/services/utils/useUtils';
import { ConfirmationDialog } from '@/components/common';
import { DropDownWithSearch } from '@/components/common';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import PartnerList from './PartnerList';
import { sharedConstants } from '@/constants';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';

const Partner = () => {
    const navigate = useNavigate();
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

    const pageName = 'partners';

    const getDataHandler = {
        delete: handleDelete,
        edit: handleEdit,
        editUser: handleEditUser,
        deleteUser: handleDeleteUser,
    };

    useEffect(() => {
        const initialize = async () => {
            const configData = await uiConfigService.getListViewConfig('partners') || {};
            configData.filters = utilsService.getPageFilters(pageName);
            setConfig(configData.filters);
            setCfgOpt(configData.filterOptions);
            setSearchValue(configData.filters?.searchValue || '');
            setRefresh(configData?.refresh ?? false);
            await getData();
        };
        initialize();
    }, []);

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
                (err && err.errorMessage) || sharedConstants.defaultErrorMessage
            );
        }
    };

    const getSelectedValue = (list = [], fieldName: any) => {
        const filters = config.filters?.[fieldName] || [];
        return list.filter((l: any) => filters.includes(l.name));
    };

    const selectedValues = useMemo(() => {
        const result: any = {};
        Object.entries(cfgOpt || {}).forEach(([key, item]: any) => {
            result[item.field] = getSelectedValue(config[item.label], item.field);
        });
        return result;
    }, [cfgOpt, config]);

    const getListData = async () => {
        try {
            const partnerData = await callHandler();
            const configWithSearch = {
                ...config,
                filters: {
                    ...config.filters,
                    searchValue: searchValue || ''
                }
            };
            filterListData({
                data: partnerData,
                dataCollection: partnerData,
                config: configWithSearch,
                pageName,
                searchValue,
                title: 'Partner'
            }, setData);
        } catch (err: any) {
            errorAlert(
                (err && err.errorMessage) || sharedConstants.defaultErrorMessage
            );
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
                const exists = updatedOptions.some((option: any) =>
                    option.name === partner.updatedBy.login
                );
                if (!exists) {
                    updatedOptions.push({
                        name: partner.updatedBy.login,
                        id: partner.updatedBy._id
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
        setConfig((prev: any) => ({ ...prev, 'Partner': options }));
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
            confirmation: () => confirmationDialog(row)
        });
    }

    const confirmationDialog = async (row: any) => {
        try {
            await partnersService.deletePartner(row);
            successAlert('Partner deleted successfully');
            getListData();
        } catch (err: any) {
            errorAlert(err.errorMessage || 'Cannot delete partner');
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
            confirmation: () => confirmationDialogUser(row)
        });
    }

    const confirmationDialogUser = async (row: any) => {
        try {
            await partnersService.deleteUser(row);
            successAlert('User deleted successfully');
            getListData();
        } catch (err: any) {
            errorAlert(err.errorMessage || 'Cannot delete user');
        }
    };

    const handleChange = (options: any) => {
        onChange({
            config,
            searchValue,
            dataCollection,
            pageName,
            data
        }, options, true, setData);
    };

    const resetFilters = () => {
        setSearchValue('');
        setConfig((prev: any) => ({ ...prev, filters: { ...prev.filters } }));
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
                console.error("Failed to stringify sort options", error);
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
            console.error("Error fetching partner data", err);
        }
    };

    const openDialog = (props: {}) => {
        matDialog.open({
            component: ConfirmationDialog,
            data: props
        });
    };

    return (
        <div className="app-partner">
            {/* Header Card */}
            <div className="bg-white shadow-none border-b border-[#eaecf0]">
                <div className="flex justify-between items-center">
                    <div className="text-2xl font-semibold py-7 px-6 text-[#1d2939]">Partners</div>
                    <div className="p-6">
                        {checkPerms({ FX_Partner: ['create'] }) && (
                            <button
                                className="flex items-center bg-[#0b4a87] hover:bg-[#0b4a87] text-white py-2 px-4 rounded"
                                onClick={createPartner}
                                aria-label="Create Partner"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Create New
                            </button>
                        )}
                    </div>
                </div>
            </div>
            {/* Panel Content */}
            <div className="p-8 bg-[#f9fafb]">
                <div className="bg-white border border-[#eaecf0] rounded">
                    {/* Search Section */}
                    <div className="flex items-center justify-between p-4">
                        <div className="flex justify-end w-full">
                            <div className="relative max-w-[370px]">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                    <Search className="h-4 w-4 text-gray-400" />
                                </div>
                                <input
                                    type="search"
                                    className="pl-10 p-2 border border-gray-300 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Search by Partner Name"
                                    value={searchValue}
                                    onChange={(e) => {
                                        setSearchValue(e.target.value);
                                        handleChange({ input: e.target.value });
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                    {/* Filter Section */}
                    <div className="flex justify-between items-center p-5 border-t border-b border-[#EAECF0]">
                        <div className="flex flex-wrap flex-grow">
                            {Object.entries(cfgOpt || {}).map(([key, item]: [string, any]) => (
                                <div key={key} className="w-1/5 pr-4 mb-2">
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
                        <div className="flex items-center">
                            {refresh && (
                                <button
                                    className="mr-2 p-2 border border-gray-300 rounded-md hover:bg-gray-100"
                                    onClick={getRefreshData}
                                >
                                    <RotateCw className="h-4 w-4 text-gray-500" />
                                </button>
                            )}
                            <button
                                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100"
                                onClick={resetFilters}
                            >
                                Reset Filters
                            </button>
                        </div>
                    </div>
                    {/* Partner List */}
                    <PartnerList
                        data={data}
                        config={config}
                        handler={getDataHandler}
                    />
                </div>
            </div>
        </div>
    );
};

export default Partner;