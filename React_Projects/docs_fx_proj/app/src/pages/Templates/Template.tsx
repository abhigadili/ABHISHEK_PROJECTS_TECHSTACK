import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveAs } from 'file-saver';
import {
    ArrowDownToLine,
    Plus,
    Search,
    RefreshCw,
    Upload,
    Info,
    List,
    Grid,
    Download,
    LayoutGrid
} from 'lucide-react';

// Assume these services are converted to React hooks or context
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useAuth } from '@/services/auth/useAuth';
import { useIntegrations } from '@/services/integrations/useIntegrations';
import { usePartners } from '@/services/partners/usePartners';
import { usePrograms } from '@/services/programs/usePrograms';
import { useTemplates } from '@/services/templates/useTemplates';
import { useUtils } from '@/services/utils/useUtils';
import { useDynamicPipe } from '@/services/dynamic-pipe/useDynamicPipe';
import { useService } from '@/services/service';
import { sharedConstants } from '@/constants';

import TemplateList from './TemplateList';
import TemplateGrid from './TemplateGrid';
import { useAlert } from '@/services/alert/useAlert';
import { ConfirmationDialog, DropDownWithSearch } from '@/components/common';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';

interface OptionModel {
    input: any;
    fieldName?: string;
}

interface DropdownOptionModel {
    [key: string]: string[] | string;
}

export default function TemplatesComponent() {
    const navigate = useNavigate();
    const uiConfigService = useUiConfig();
    const alertService = useSnackbar();
    const authService = useAuth();
    const integrationsService = useIntegrations();
    const partnersService = usePartners();
    const programsService = usePrograms();
    const templatesService = useTemplates();
    const utilsService = useUtils();
    const pipeService: any = useDynamicPipe();
    const service = useService();
    const matDialog = useMatDialog();

    // State variables
    const [config, setConfig] = useState<any>({});
    const [data, setData] = useState<any>([]);
    const [dataCollection, setDataCollection] = useState<any>([]);
    const [showListView, setShowListView] = useState(true);
    const [searchValue, setSearchValue] = useState('');
    const [refresh, setRefresh] = useState(false);
    const [cfgOpt, setCfgOpt] = useState<CfgOpt>({});
    const [enumData, setEnumData] = useState<any>({});
    const [enums, setEnums] = useState<any>([]);
    const [partnersOptions, setPartnersOptions] = useState([]);
    const [lastUpdatedByOptions, setLastUpdatedByOptions] = useState([]);
    const [requiredData, setRequiredData] = useState({ selectedData: [] });
    const useRefInitialize = useRef(false);

    const [dropdownFilters, setDropdownFilters] = useState<DropdownOptionModel>(localStorage.getItem('__templates_filters') ? JSON.parse(localStorage.getItem('__templates_filters') ?? '{}') : {});

    const pageName = 'templates';

    interface CfgItem {
        placeholder: string;
        searchplaceholder: string;
        label: string;
        field: string;
    }
    type CfgOpt = Record<string, CfgItem>;

    // Handlers for data operations
    const getDataHandler = {
        copy: (row: any) => copy(row),
        delete: (row: any) => deleteTemplate(row),
        edit: (row: any) => edit(row),
        export: (data: any) => exportTemplate(data),
        getSelectedElements: (data: any) => setSelectedElements(data)
    };

    useEffect(() => {
        initializeComponent();
    }, []);

    useEffect(() => {
        if (config?.queryOptions && !useRefInitialize.current) {
            getData();
            useRefInitialize.current = true;
        }
    }, [config, dataCollection]);

    useEffect(() => {
        setData(dataCollection);
    }, [dataCollection]);

    useEffect(() => {
        if (config?.queryOptions && Object.keys(dropdownFilters).length) {
            Object.keys(dropdownFilters).forEach(e => {
                if (typeof dropdownFilters[e] === 'string') {
                    handleChange({ input: dropdownFilters[e] ?? '' });
                }
                else if (typeof dropdownFilters[e] === 'object') {
                    handleChange({ fieldName: e, input: dropdownFilters[e]?.map(x => ({ "name": x })) ?? [] }, true)
                }
            }
            )
        }

    }, [config, dataCollection, JSON.stringify(dropdownFilters)]);

    const initializeComponent = async () => {
        const templateConfig = await uiConfigService.getListViewConfig('templates') || {};
        const integrationsConfig = await uiConfigService.getListViewConfig('integrations') || {};

        // Clone and filter integrations config
        const filteredIntegrationsConfig: any = JSON.parse(JSON.stringify(integrationsConfig));
        if (filteredIntegrationsConfig.data) {
            filteredIntegrationsConfig.data = filteredIntegrationsConfig.data.filter((i: { modifySource: any; source: string; displayPages: string | string[]; }) => {
                if (i.modifySource) {
                    i.source = 'templates';
                }
                if (!i?.displayPages) {
                    return true;
                } else {
                    return i.displayPages.includes("templates");
                }
            });
        }

        templateConfig.integrations = filteredIntegrationsConfig;
        const isListView = service.getComponentView('templateListView');

        templateConfig.filters = {};
        templateConfig.Status = [
            { name: 'Published', id: 'Published' },
            { name: 'Revision', id: 'Revision' }
        ];

        setConfig(templateConfig);
        setCfgOpt(templateConfig.filterOptions || {});
        setShowListView(isListView);
        setRefresh(templateConfig?.refresh ?? false);

        // await getData();
    };

    const getData = async () => {
        await getFilterData();
        await getListData();
    };

    const getFilterData = async () => {
        const types = ['RCXProcess', 'DataType', 'FileFormatType', 'QuoteStringType', 'MathFuncs', 'DateFormatType', 'TransformType'];
        const enumType = 'EnumType';
        const query = {
            query: JSON.stringify({
                $or: [
                    { type: { $in: types } },
                    { type: enumType, value: { $in: types } }
                ],
                lang: 'en'
            })
        };

        try {
            const enumsData: any = await programsService.getEnums(query);
            setEnums(enumsData);

            const processedEnumData: any = {};
            for (const x of enumsData) {
                if (!processedEnumData[x.type]) {
                    processedEnumData[x.type] = [];
                }
                processedEnumData[x.type].push(x);
            }
            setEnumData(processedEnumData);

            getDropDownEnums(processedEnumData.RCXProcess, 'RCX Process');

            const allPartners = await partnersService.getPartners({});
            getPartnersOptions(allPartners);

        } catch (err: any) {
            const errorMessage = err?.errorMessage || err?.response?.data?.message;
            alertService.errorAlert(
                errorMessage || sharedConstants.defaultErrorMessage
            );
        }
    };

    const getRefreshData = async () => {
        await getListData();
    };

    const getRcxprocesslabel = (rcxProcessData: any) => {
        const updatedData = [...data];
        updatedData.forEach((item: any) => {
            const matchingEnum = rcxProcessData?.find(
                (enumItem: any) => enumItem.value === item.rcxProcess
            );

            if (matchingEnum) {
                item.rcxProcess = matchingEnum.label;
            }
        });
        setData(updatedData);
    };

    const getListData = async () => {
        try {
            const fetchedData = await callHandler();
            setData(fetchedData);
            setDataCollection(fetchedData);

            if (enumData.RCXProcess) {
                getRcxprocesslabel(enumData.RCXProcess);
            }

            getUpdatedByOptions(fetchedData);
            utilsService.filterListData({
                data: fetchedData,
                dataCollection: fetchedData,
                config,
                searchValue,
                pageName: 'templates'
            }, setData);

        } catch (err: any) {
            const errorMessage = err?.errorMessage || err?.response?.data?.message;
            alertService.errorAlert(
                errorMessage || sharedConstants.defaultErrorMessage
            );
        }
    };

    const getDropDownEnums = (enums: any, enumName: any) => {
        const options = enums?.map((e: any) => {
            return { name: e.label, id: e._id };
        });

        setConfig((prevConfig: any) => ({
            ...prevConfig,
            [enumName]: options
        }));
    };

    const getPartnersOptions = (partners: any) => {
        const options = partners.map((p: any) => {
            return { name: p.name, id: p._id };
        });

        setPartnersOptions(options);
        setConfig((prevConfig: any) => ({
            ...prevConfig,
            'Partner': options
        }));
    };

    const getUpdatedByOptions = (data: any) => {
        const updatedOptions: any = [...lastUpdatedByOptions];

        for (const i of data) {
            const updatedByArray = updatedOptions.map((obj: any) => obj.name);
            const uniqueUpdatedBySet = new Set(updatedByArray);
            const uniqueUpdatedByArray = Array.from(uniqueUpdatedBySet);

            if (i.updatedBy?.login && !uniqueUpdatedByArray.includes(i.updatedBy.login)) {
                const updatedByObj = {
                    name: i.updatedBy.login,
                    id: i.updatedBy._id,
                };

                updatedOptions.push(updatedByObj);
            }
        }

        setLastUpdatedByOptions(updatedOptions);
        setConfig((prevConfig: any) => ({
            ...prevConfig,
            'Last Updated By': updatedOptions
        }));
    };

    const viewGrid = () => {
        service.setComponentView('templateListView', false);
        setShowListView(false);
    };

    const viewList = () => {
        service.setComponentView('templateListView', true);
        setShowListView(true);
    };

    const createTemplate = () => {
        navigate('/templates/create');
    };

    const copy = (row: any) => {
        matDialog.open({
            component: ConfirmationDialog,
            data: {
                data: row,
                schema: 'Template',
                getInput: true,
                inputType: 'text',
                header: 'Please enter the Template Name',
                confirmationWithData: confirmationWithData
            },
            width: '600px'
        })
    };

    const confirmationWithData = async (row: { rcxProcess: any; }, name: string) => {
        try {
            const matchedEnum = enums.find(
                (enumItem: { label: any; }) => enumItem.label === row.rcxProcess
            );

            if (matchedEnum) {
                row.rcxProcess = matchedEnum.value;
            }

            const newRow = JSON.parse(JSON.stringify(row));

            delete newRow?._id;
            newRow.name = name || newRow.name + ' - copy';
            newRow.status = 'Revision';
            delete newRow?.createdAt;
            delete newRow?.createdBy;
            delete newRow?.updatedAt;
            delete newRow?.updatedBy;

            await templatesService.postIntegrationTemplate(newRow, false);

            alertService.successAlert('Template copied successfully.');
            getListData();

        } catch (err: any) {
            alertService.errorAlert(
                err.errors?.[0] || sharedConstants.defaultErrorMessage
            );
        }
    };

    const editTemplate = (row: { status: string; _id: any; }) => {
        row.status = 'Revision';
        navigate(`/templates/edit/${row._id}`);
    };

    const setSelectedElements = (data: any) => {
        setRequiredData({ selectedData: data });
    }

    const edit = async (row: { _id: any; status: string; name: any; }) => {
        const query = JSON.stringify({ template: row._id });
        const depIntegrations: any = await integrationsService.getIntegrations({ query });
        const validStatuses = ['Paused', 'Publish Pending', 'Published'];
        const hasValidIntegrationStatus = depIntegrations.some((item: { status: string; }) =>
            validStatuses.includes(item.status)
        );

        if (row.status === 'Published' && depIntegrations.length) {
            if (hasValidIntegrationStatus) {
                openDialog({
                    schema: 'Warning',
                    content: `Unable to edit template <strong>${row.name}</strong>, as it is used in one or more integrations.`,
                    confirmButton: 'Close',
                    disableCancelButton: true
                });
            } else {
                openDialog({
                    schema: 'Warning',
                    content: `The template <strong>${row.name}</strong> is currently utilized in one or more integrations, meaning that any modifications to the template will impact the execution of these integrations. Would you like to proceed?`,
                    confirmButton: 'Yes',
                    cancelButton: 'Cancel',
                    confirmation: () => editTemplate(row)
                });
            }
        } else {
            editTemplate(row);
        }
    };

    const deleteTemplate = (row: { name: any; }) => {
        openDialog({
            data: row,
            schema: 'Delete Template',
            content: `Are you sure that you want to delete <strong>${row.name}</strong>?`,
            confirmButton: 'Yes, Delete',
            cancelButton: 'No',
            confirmation: () => confirmationDialog(row)
        });
    };

    const updateEnumData = () => {
        const processedEnums: any = {};
        enums.forEach((e: { type: string | number; }) => {
            if (!processedEnums[e.type]) {
                processedEnums[e.type] = [];
            }
            processedEnums[e.type]?.push(e);
        });
        return processedEnums;
    };

    const exportTemplate = (data: any = {}) => {
        let dataCopy = {
            data: JSON.parse(JSON.stringify(data)),
            enums: updateEnumData(),
            templateName: data.name || 'templates',
            isExport: true
        };

        if (!Array.isArray(dataCopy.data)) {
            dataCopy.data = [dataCopy.data];
        }

        if (enumData['RCXProcess']?.length) {
            dataCopy.data.forEach((template: { rcxProcess: any; }) => {
                let enumVal = enumData['RCXProcess'].find((item: { label: any; }) => {
                    return item.label === template.rcxProcess;
                });
                if (enumVal?.value) {
                    template.rcxProcess = enumVal.value;
                }
            });
        }

        validateAndExport(dataCopy);
    };

    const validateAndExport = async (dataCopy: { data?: any; enums?: {}; templateName: any; isExport?: boolean; }) => {
        let dialogData = null;

        try {
            templatesService.postIntegrationTemplate(
                utilsService.filterTemplateData(JSON.parse(JSON.stringify(dataCopy))),
                false,
                true
            );
        } catch {
            dialogData = {
                schema: 'Export Failed',
                content: 'Please resolve the validation errors and try again.',
                confirmButton: 'Ok',
                disableCancelButton: true
            };
        }

        openDialog(
            dialogData || {
                data: dataCopy,
                schema: 'Export Template',
                content: `Are you sure that you want to export <strong>${dataCopy.templateName}</strong>?`,
                confirmButton: 'Yes',
                cancelButton: 'No',
                confirmation: () => exportData(dataCopy)
            }
        );
    };

    const exportData = (data: { templateName: any; }) => {
        let fileName = data.templateName;
        fileName += '.json';
        const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
        saveAs(blob, fileName);
    };

    const importTemplate = () => {
        matDialog.open({
            component: ConfirmationDialog,
            minWidth: '35vw',
            data: {
                confirmationButton: 'Import',
                schema: 'Validation',
                getInput: true,
                header: 'Include Json File',
                placeHolder: 'Include Json File',
                inputType: 'file',
                dialogType: 'testFile',
                slideToggle: true,
                slideToggleContent: 'Do you want to override existing template?',
                confirmationWithData: importFile
            }
        });
    };

    const templateImportStatus = async () => {
        try {
            let res: any = await templatesService.importStatus();
            let formattedData = [];
            let cssProperty = '';
            let fields = [{ field: 'Name', value: res?.name || '-', css: '' }];

            let status = res?.status || '-';
            if (status === 'Running') {
                cssProperty = 'color: #d98f0f; border: 1px solid #d98f0f; border-radius: 5px; padding-left: 4px; width: 58px';
            } else if (status === 'Error') {
                cssProperty = 'color: #ad2807; border: 1px solid #ad2807; border-radius: 5px; padding-left: 4px; width: 35px';
            } else if (status === 'Completed') {
                cssProperty = 'color: #058007; border: 1px solid #058007; border-radius: 5px; padding-left: 4px; width: 78px';
            }

            fields.push({ field: 'Status', value: status, css: cssProperty });
            formattedData.push(fields);
            formattedData.push([
                { field: 'Submit Time', value: pipeService.pipes['dateTimeFormat'](res?.submitTime) || '-' },
                { field: 'Completion Time', value: pipeService.pipes['dateTimeFormat'](res?.completionTime) || '-' }
            ]);

            if (res?.result) {
                formattedData.push([{ field: 'Result', value: res.result, css: 'color: #058007' }]);
            }

            if (res?.error) {
                formattedData.push([{ field: 'Error', value: res.error, css: 'color: #ad2807' }]);
            }

            openDialog({
                formView: true,
                schema: 'Template Import Details',
                confirmButton: 'Ok',
                disableCancelButton: true,
                data: formattedData
            });

        } catch (err: any) {
            const errorMessage = err?.errorMessage || err?.response?.data?.message;
            alertService.errorAlert(errorMessage || sharedConstants.defaultErrorMessage);
        }
    };

    const importFile = async (row: any, file: File, isToggleActive: string | Blob) => {
        const formData = new FormData();
        formData.append('file', file, file.name);

        try {
            let programs: any = await programsService.getProgramDetails()
            formData.append('programId', programs?.[0]?._id);
            formData.append('overrideExistingTemplate', isToggleActive);

            let res: any = await templatesService.importTemplates(formData);

            openDialog({
                schema: 'Job Info',
                confirmButton: 'Ok',
                disableCancelButton: true,
                content: res?.message,
                confirmation: getRefreshData
            });

        } catch (err: any) {
            openDialog({
                data: {
                    type: 'errorDialog',
                    schema: 'Job Info',
                    confirmButton: 'Ok',
                    disableCancelButton: true,
                    content: [{ value: { statusCode: err?.httpStatusCode, errorCode: err?.errorCode, connection: err?.errorMessage } }]
                }
            });
        }
    };

    const confirmationDialog = async (row: any) => {
        try {
            await templatesService.deleteTemplates(row);
            alertService.successAlert('Template deleted successfully');
            getListData();
        } catch (err: any) {
            const errorMessage = err?.errorMessage || err?.response?.data?.message;
            alertService.errorAlert(
                errorMessage || sharedConstants.deleteTemplateErrorMsg
            );
        }
    };

    const handleChange = (options: { input: any; fieldName?: string }, isDropdown?: boolean) => {
        utilsService.onChange({
            data,
            dataCollection,
            config,
            searchValue: isDropdown ? '' : (options.input || searchValue),
            pageName: 'templates'
        }, options, true, setData);

        if (options.input !== undefined && !isDropdown) {
            setSearchValue(options.input);
            setDropdownFilters(prev => ({ ...prev, 'searchValue': options.input }));
        }
        if (isDropdown) {
            maintainFilters(options);
        }
    };

    const maintainFilters = (options: OptionModel) => {
        if (!dropdownFilters || (dropdownFilters && Object.keys(dropdownFilters).length === 0)) {
            const filters: any = {};
            filters[options.fieldName + ''] = options.input?.map((e: any) => e.name);
            setDropdownFilters(filters);
        }
        else {
            if (options.fieldName) {
                dropdownFilters[options.fieldName + ''] = options.input?.map((e: any) => e.name);
            }
            if (dropdownFilters[options.fieldName + '']?.length === 0) {
                delete dropdownFilters[options.fieldName + ''];
            }
            setDropdownFilters(dropdownFilters);
        }
        console.log('maintainFilters-->dropdownFilters', dropdownFilters);
    }

    const resetFilters = () => {
        localStorage.removeItem('__templates_filters');
        setDropdownFilters({});
        setSearchValue('');
        setConfig((prev: any) => ({ ...prev, filters: {} }));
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

    const callHandler = async () => {
        const userDetail = await authService.getUser();
        const partner = userDetail.partner || '';

        const query: Record<string, string> = {
            populate: JSON.stringify([
                { path: 'partner' },
                { path: 'updatedBy', select: 'login' }
            ])
        };

        if (config?.queryOptions?.sort) {
            query.sort = JSON.stringify(config.queryOptions.sort);
        }

        if (partner) {
            query.query = JSON.stringify({ partner });
        }

        return templatesService.getTemplates(query);
    };


    const openDialog = (props: {}) => {
        matDialog.open({
            component: ConfirmationDialog,
            data: props
        });
    };

    return (
        <div className="flex flex-col">
            {/* Header */}
            <div className="bg-white shadow-sm border-b border-gray-200">
                <div className="flex items-center justify-between p-6">
                    <h1 className="text-2xl font-semibold text-gray-800">Templates</h1>
                    <div className="flex space-x-3">
                        {utilsService.checkPerms({ FX_IntegrationTemplate: ['create'] }) && (
                            <button
                                className="bg-[#0b4a87] hover:bg-[#0b4a87] text-[#ffffff] px-4 py-2 rounded flex items-center"
                                onClick={importTemplate}
                            >
                                <Download className="w-5 h-5 mr-2" />
                                Import
                            </button>
                        )}

                        {utilsService.checkPerms({ Job: ['read'] }) && (
                            <button
                                className="bg-[#0b4a87] hover:bg-[#0b4a87] text-[#ffffff] px-4 py-2 rounded flex items-center"
                                onClick={templateImportStatus}
                            >
                                <Info className="w-5 h-5 mr-2" />
                                Import Status
                            </button>
                        )}

                        {utilsService.checkPerms({ FX_IntegrationTemplate: ['create'] }) && (
                            <button
                                className="bg-[#0b4a87] hover:bg-[#0b4a87] text-[#ffffff] px-4 py-2 rounded flex items-center"
                                onClick={createTemplate}
                            >
                                <Plus className="w-5 h-5 mr-2" />
                                Create New
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Panel */}
            <div className="bg-gray-50 p-6">
                <div className="bg-white border border-gray-200 rounded-md">
                    {/* Search and View Toggle Section */}
                    <div className="p-4 flex items-center justify-between border-b border-gray-200">
                        <div className="flex-1 flex justify-end items-center">
                            <div className="relative w-2/5 max-w-md mr-4">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Search className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="search"
                                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Search by Template Name or Description"
                                    value={searchValue}
                                    onChange={(e) => handleChange({ input: e.target.value })}
                                />
                            </div>

                            <div className="flex items-center border border-gray-300 rounded-md">
                                <button
                                    className={`p-2 ${showListView ? 'bg-blue-50 border border-blue-300 text-blue-700' : 'text-black'}`}
                                    onClick={viewList}
                                >
                                    <List className="h-6 w-6" />
                                </button>
                                <button
                                    className={`p-2 ${!showListView ? 'bg-blue-50 border border-blue-300 text-blue-700' : 'text-black'}`}
                                    onClick={viewGrid}
                                >
                                    <LayoutGrid className="h-6 w-6" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Filters Section */}
                    <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                        <div className="flex-grow flex flex-wrap gap-4">
                            {cfgOpt && Object.entries(cfgOpt || {}).map(([key, item]: [string, any], index) => (
                                <div key={index} className={`w-full sm:w-1/2 md:w-1/3 lg:w-1/5 pr-4 ${item.class === 'small-dropdown' ? 'lg:w-[18%]' :
                                    item.class === 'big-dropdown' ? 'lg:w-[23%]' : ''
                                    }`}>
                                    <DropDownWithSearch
                                        placeHolder={item.placeholder}
                                        placeHolderSearchBox={item.searchplaceholder}
                                        label={item.label}
                                        multiple={true}
                                        selectBoxOptions={config[item.label]}
                                        selectedValue={selectedValues[item.field]}
                                        fieldName={item.field}
                                        onValueChange={(options: any) => handleChange(options, true)}
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="flex items-center space-x-2">
                            {refresh && (
                                <button
                                    className="p-2 border border-gray-300 rounded-md hover:bg-gray-50"
                                    onClick={getRefreshData}
                                >
                                    <RefreshCw className="h-5 w-5 text-gray-600" />
                                </button>
                            )}

                            <button
                                className="py-2 px-4 border border-gray-300 rounded-md hover:bg-gray-50"
                                onClick={resetFilters}
                            >
                                Reset Filters
                            </button>

                            {requiredData?.selectedData?.length > 0 && (
                                <button
                                    className="py-2 px-4 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center"
                                    onClick={() => exportTemplate(requiredData.selectedData)}
                                >
                                    <ArrowDownToLine className="h-4 w-4 mr-2" />
                                    Export
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Templates List/Grid View */}
                    {showListView ? (
                        <TemplateList
                            config={config}
                            handler={getDataHandler}
                            requiredData={requiredData}
                            data={data}
                        />
                    ) : (
                        <TemplateGrid
                            handler={getDataHandler}
                            data={data}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}