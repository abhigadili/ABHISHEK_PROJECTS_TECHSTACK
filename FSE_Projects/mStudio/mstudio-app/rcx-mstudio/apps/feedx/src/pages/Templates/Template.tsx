import { useState, useEffect, useMemo, useRef } from 'react';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import { saveAs } from 'file-saver';
import {
  ArrowDownToLine,
  Plus,
  Search,
  Info,
  List,
  Download,
  LayoutGrid,
  RotateCw,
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
import { ConfirmationDialog } from '@/components/common';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { Button, ButtonGroup, Select, TextField, Typography } from '@lm-org/rds';

interface OptionModel {
  input: any;
  fieldName?: string;
}

interface DropdownOptionModel {
  [key: string]: string[] | string;
}

export default function TemplatesComponent() {
  const navigate = useAppNavigate();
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
  const [showListView, setShowListView] = useState<'list' | 'card'>('list');
  const [searchValue, setSearchValue] = useState('');
  const [refresh, setRefresh] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [cfgOpt, setCfgOpt] = useState<CfgOpt>({});
  const [enumData, setEnumData] = useState<any>({});
  const [enums, setEnums] = useState<any>([]);
  const [partnersOptions, setPartnersOptions] = useState([]);
  const [lastUpdatedByOptions, setLastUpdatedByOptions] = useState([]);
  const [requiredData, setRequiredData] = useState({ selectedData: [] });
  const useRefInitialize = useRef(false);
  const [selectedFilterValues, setSelectedFilterValues] = useState<{
    [key: string]: string[];
  }>({});

  const [dropdownFilters, setDropdownFilters] = useState<DropdownOptionModel>(
    localStorage.getItem('__templates_filters')
      ? JSON.parse(localStorage.getItem('__templates_filters') ?? '{}')
      : {}
  );

  const pageName = 'templates';

  const ViewOptions = [
    {
      value: 'list',
      label: <List aria-label="Table view" />,
    },
    {
      value: 'card',
      label: <LayoutGrid aria-label="Card view" />,
    },
  ];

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
    getSelectedElements: (data: any) => setSelectedElements(data),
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
        } else if (typeof dropdownFilters[e] === 'object') {
          handleChange(
            {
              fieldName: e,
              input:
                (dropdownFilters[e] as any)?.map((x: any) => ({ name: x })) ??
                [],
            },
            true
          );
        }
      });
    }
  }, [config, dataCollection, JSON.stringify(dropdownFilters)]);

  const initializeComponent = async () => {
    const templateConfig =
      (await uiConfigService.getListViewConfig('templates')) || {};
    const integrationsConfig =
      (await uiConfigService.getListViewConfig('integrations')) || {};

    // Clone and filter integrations config
    const filteredIntegrationsConfig: any = JSON.parse(
      JSON.stringify(integrationsConfig)
    );
    if (filteredIntegrationsConfig.data) {
      filteredIntegrationsConfig.data = filteredIntegrationsConfig.data.filter(
        (i: {
          modifySource: any;
          source: string;
          displayPages: string | string[];
        }) => {
          if (i.modifySource) {
            i.source = 'templates';
          }
          if (!i?.displayPages) {
            return true;
          } else {
            return i.displayPages.includes('templates');
          }
        }
      );
    }

    templateConfig.integrations = filteredIntegrationsConfig;
    const isListView = service.getComponentView('templateListView');

    templateConfig.filters = {};
    templateConfig.Status = [
      { name: 'Published', id: 'Published' },
      { name: 'Revision', id: 'Revision' },
    ];

    setConfig(templateConfig);
    setCfgOpt(templateConfig.filterOptions || {});
    setShowListView(isListView ? 'list' : 'card');
    setRefresh(templateConfig?.refresh ?? false);

    // await getData();
  };

  const getData = async () => {
    await getFilterData();
    await getListData();
  };

  const getFilterData = async () => {
    const types = [
      'RCXProcess',
      'DataType',
      'FileFormatType',
      'QuoteStringType',
      'MathFuncs',
      'DateFormatType',
      'TransformType',
    ];
    const enumType = 'EnumType';
    const query = {
      query: JSON.stringify({
        $or: [
          { type: { $in: types } },
          { type: enumType, value: { $in: types } },
        ],
        lang: 'en',
      }),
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
      const errorMessage =
        err?.response.data.message || err?.response?.data?.message;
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
      setIsLoading(true);
      const fetchedData = await callHandler();
      setData(fetchedData);
      setDataCollection(fetchedData);

      if (enumData.RCXProcess) {
        getRcxprocesslabel(enumData.RCXProcess);
      }

      getUpdatedByOptions(fetchedData);
      utilsService.filterListData(
        {
          data: fetchedData,
          dataCollection: fetchedData,
          config,
          searchValue,
          pageName: 'templates',
        },
        setData
      );
    } catch (err: any) {
      const errorMessage =
        err?.response.data.message || err?.response?.data?.message;
      alertService.errorAlert(
        errorMessage || sharedConstants.defaultErrorMessage
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getDropDownEnums = (enums: any, enumName: any) => {
    const options = enums?.map((e: any) => {
      return { name: e.label, id: e._id };
    });

    setConfig((prevConfig: any) => ({
      ...prevConfig,
      [enumName]: options,
    }));
  };

  const getPartnersOptions = (partners: any) => {
    const options = partners.map((p: any) => {
      return { name: p.name, id: p._id };
    });

    setPartnersOptions(options);
    setConfig((prevConfig: any) => ({
      ...prevConfig,
      Partner: options,
    }));
  };

  const getUpdatedByOptions = (data: any) => {
    const updatedOptions: any = [...lastUpdatedByOptions];

    for (const i of data) {
      const updatedByArray = updatedOptions.map((obj: any) => obj.name);
      const uniqueUpdatedBySet = new Set(updatedByArray);
      const uniqueUpdatedByArray = Array.from(uniqueUpdatedBySet);

      if (
        i.updatedBy?.login &&
        !uniqueUpdatedByArray.includes(i.updatedBy.login)
      ) {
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
      'Last Updated By': updatedOptions,
    }));
  };

  const viewGrid = () => {
    service.setComponentView('templateListView', false);
    setShowListView('card');
  };

  const viewList = () => {
    service.setComponentView('templateListView', true);
    setShowListView('list');
  };

  const handleViewChange = (newView: string | string[]) => {
    if (newView === 'list') {
      viewList();
    } else {
      viewGrid();
    }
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
        confirmationWithData: confirmationWithData,
      },
      maxWidth: '2xl'
    });
  };

  const confirmationWithData = async (
    row: { rcxProcess: any },
    name: string
  ) => {
    try {
      const matchedEnum = enums.find(
        (enumItem: { label: any }) => enumItem.label === row.rcxProcess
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

      await templatesService.postIntegrationTemplate({ params: newRow, isEdit: false, appendQuery: false });

      alertService.successAlert('Template copied successfully.');
      getListData();
    } catch (err: any) {
      alertService.errorAlert(
        err.errors?.[0] || sharedConstants.defaultErrorMessage
      );
    }
  };

  const editTemplate = (row: { status: string; _id: any }) => {
    row.status = 'Revision';
    navigate(`/templates/edit/${row._id}`);
  };

  const setSelectedElements = (data: any) => {
    setRequiredData({ selectedData: data });
  };

  const edit = async (row: { _id: any; status: string; name: any }) => {
    const query = JSON.stringify({ template: row._id });
    const depIntegrations: any = await integrationsService.getIntegrations({
      query,
    });
    const validStatuses = ['Paused', 'Publish Pending', 'Published'];
    const hasValidIntegrationStatus = depIntegrations.some(
      (item: { status: string }) => validStatuses.includes(item.status)
    );

    if (row.status === 'Published' && depIntegrations.length) {
      if (hasValidIntegrationStatus) {
        openDialog({
          schema: 'Warning',
          content: `Unable to edit template <strong>${row.name}</strong>, as it is used in one or more integrations.`,
          confirmButton: 'Close',
          disableCancelButton: true,
        });
      } else {
        openDialog({
          schema: 'Warning',
          content: `The template <strong>${row.name}</strong> is currently utilized in one or more integrations, meaning that any modifications to the template will impact the execution of these integrations. Would you like to proceed?`,
          confirmButton: 'Yes',
          cancelButton: 'Cancel',
          confirmation: () => editTemplate(row),
        });
      }
    } else {
      editTemplate(row);
    }
  };

  const deleteTemplate = (row: { name: any }) => {
    openDialog({
      data: row,
      schema: 'Delete Template',
      content: `Are you sure that you want to delete <strong>${row.name}</strong>?`,
      confirmButton: 'Yes, Delete',
      cancelButton: 'No',
      confirmation: () => confirmationDialog(row),
    });
  };

  const updateEnumData = () => {
    const processedEnums: any = {};
    enums.forEach((e: { type: string | number }) => {
      if (!processedEnums[e.type]) {
        processedEnums[e.type] = [];
      }
      processedEnums[e.type]?.push(e);
    });
    return processedEnums;
  };

  const exportTemplate = (data: any = {}) => {
    const dataCopy = {
      data: JSON.parse(JSON.stringify(data)),
      enums: updateEnumData(),
      templateName: data.name || 'templates',
      isExport: true,
    };

    if (!Array.isArray(dataCopy.data)) {
      dataCopy.data = [dataCopy.data];
    }

    if (enumData['RCXProcess']?.length) {
      dataCopy.data.forEach((template: { rcxProcess: any }) => {
        const enumVal = enumData['RCXProcess'].find((item: { label: any }) => {
          return item.label === template.rcxProcess;
        });
        if (enumVal?.value) {
          template.rcxProcess = enumVal.value;
        }
      });
    }

    validateAndExport(dataCopy);
  };

  const validateAndExport = async (dataCopy: {
    data?: any;
    enums?: {};
    templateName: any;
    isExport?: boolean;
  }) => {
    let dialogData = null;

    try {
      templatesService.postIntegrationTemplate({
        params: utilsService.filterTemplateData(JSON.parse(JSON.stringify(dataCopy))),
        isEdit: false,
        appendQuery: true
      });
    } catch {
      dialogData = {
        schema: 'Export Failed',
        content: 'Please resolve the validation errors and try again.',
        confirmButton: 'Ok',
        disableCancelButton: true,
      };
    }

    openDialog(
      dialogData || {
        data: dataCopy,
        schema: 'Export Template',
        content: `Are you sure that you want to export <strong>${dataCopy.templateName}</strong>?`,
        confirmButton: 'Yes',
        cancelButton: 'No',
        confirmation: () => exportData(dataCopy),
      }
    );
  };

  const exportData = (data: { templateName: any }) => {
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
        confirmationWithData: importFile,
      },
    });
  };

  const templateImportStatus = async () => {
    try {
      const res: any = await templatesService.importStatus();
      const formattedData = [];
      let cssProperty = '';
      const fields = [{ field: 'Name', value: res?.name || '-', css: '' }];

      const status = res?.status || '-';
      if (status === 'Running') {
        cssProperty =
          'color: #d98f0f; border: 1px solid #d98f0f; border-radius: 5px; padding-left: 4px; padding-right: 4px; width: fit-content';
      } else if (status === 'Error') {
        cssProperty =
          'color: #ad2807; border: 1px solid #ad2807; border-radius: 5px; padding-left: 4px; padding-right: 4px; width: fit-content';
      } else if (status === 'Completed') {
        cssProperty =
          'color: #058007; border: 1px solid #058007; border-radius: 5px; padding-left: 4px; padding-right: 4px; width: fit-content';
      }

      fields.push({ field: 'Status', value: status, css: cssProperty });
      formattedData.push(fields);
      formattedData.push([
        {
          field: 'Submit Time',
          value: pipeService.pipes['dateTimeFormat'](res?.submitTime) || '-',
        },
        {
          field: 'Completion Time',
          value:
            pipeService.pipes['dateTimeFormat'](res?.completionTime) || '-',
        },
      ]);

      if (res?.result) {
        formattedData.push([
          { field: 'Result', value: res.result, css: 'color: #058007' },
        ]);
      }

      if (res?.error) {
        formattedData.push([
          { field: 'Error', value: res.error, css: 'color: #ad2807; padding: 2px' },
        ]);
      }

      openDialog({
        formView: true,
        schema: 'Template Import Details',
        confirmButton: 'Ok',
        disableCancelButton: true,
        data: formattedData,
      });
    } catch (err: any) {
      const errorMessage =
        err?.response.data.message || err?.response?.data?.message;
      alertService.errorAlert(
        errorMessage || sharedConstants.defaultErrorMessage
      );
    }
  };

  const importFile = async (
    row: any,
    file: File,
    isToggleActive: string | Blob
  ) => {
    const formData = new FormData();
    formData.append('file', file, file.name);

    try {
      const programs: any = await programsService.getProgramDetails();
      formData.append('programId', programs?.[0]?._id);
      formData.append('overrideExistingTemplate', isToggleActive);

      const res: any = await templatesService.importTemplates(formData);

      openDialog({
        schema: 'Job Info',
        confirmButton: 'Ok',
        disableCancelButton: true,
        content: res?.message,
        confirmation: getRefreshData,
      });
    } catch (err: any) {
      openDialog({
        data: {
          type: 'errorDialog',
          schema: 'Job Info',
          confirmButton: 'Ok',
          disableCancelButton: true,
          content: [
            {
              value: {
                statusCode: err?.httpStatusCode,
                errorCode: err?.errorCode,
                connection: err?.response.data.message,
              },
            },
          ],
        },
      });
    }
  };

  const confirmationDialog = async (row: any) => {
    try {
      await templatesService.deleteTemplates(row);
      alertService.successAlert('Template deleted successfully');
      getListData();
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || err?.response?.data?.message;
      alertService.errorAlert(
        errorMessage || sharedConstants.deleteTemplateErrorMsg
      );
    }
  };

  const handleChange = (
    options: { input: any; fieldName?: string },
    isDropdown?: boolean
  ) => {
    utilsService.onChange(
      {
        data,
        dataCollection,
        config,
        searchValue: isDropdown ? '' : options.input || searchValue,
        pageName: 'templates',
      },
      options,
      true,
      setData
    );

    if (options.input !== undefined && !isDropdown) {
      setSearchValue(options.input);
      setDropdownFilters(prev => ({ ...prev, searchValue: options.input }));
    }
    if (isDropdown) {
      maintainFilters(options);
      const filters: any = {};
      filters[options.fieldName ?? ''] = options.input.map((e: any) => e.name);
      setSelectedFilterValues(prev => ({ ...prev, ...filters }));
    }
  };

  const maintainFilters = (options: OptionModel) => {
    if (
      !dropdownFilters ||
      (dropdownFilters && Object.keys(dropdownFilters).length === 0)
    ) {
      const filters: any = {};
      filters[options.fieldName + ''] = options.input?.map((e: any) => e.name);
      setDropdownFilters(filters);
    } else {
      if (options.fieldName) {
        dropdownFilters[options.fieldName + ''] = options.input?.map(
          (e: any) => e.name
        );
      }
      if (dropdownFilters[options.fieldName + '']?.length === 0) {
        delete dropdownFilters[options.fieldName + ''];
      }
      setDropdownFilters(dropdownFilters);
    }
  };

  const resetFilters = () => {
    localStorage.removeItem('__templates_filters');
    setDropdownFilters({});
    setSelectedFilterValues({});
    setSearchValue('');
    setConfig((prev: any) => ({ ...prev, filters: {} }));
    setData(dataCollection);
    utilsService.resetPageFilters(pageName);
  };

  const callHandler = async () => {
    const userDetail = await authService.getUser();
    const partner = userDetail.partner || '';

    const query: Record<string, string> = {
      populate: JSON.stringify([
        { path: 'partner' },
        { path: 'updatedBy', select: 'login' },
      ]),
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
      data: props,
    });
  };

  return (
    <div className="flex flex-col min-w-[370px]">
      {/* Header */}
      <div className="border-b border-gray-200 bg-[--md-sys-color-surface-container-lowest] min-h-[5.3rem]">
        <div className="flex flex-col gap-4 lg:flex-row xl:flex-row 2xl:flex-row lg:items-center xl:items-center 2xl:items-center justify-between p-6">
          <Typography variant="headline-medium" className = "host-text-font-semibold" as="h3">Templates</Typography>
          <div className="flex space-x-3">
            {utilsService.checkPerms({
              FX_IntegrationTemplate: ['create'],
            }) && (
                <Button leftIcon={<Download  className="w-5 h-5"/>} onClick={importTemplate}>
                  Import
                </Button>
              )}

            {utilsService.checkPerms({ Job: ['read'] }) && (
              <Button leftIcon={<Info  className="w-5 h-5"/>} onClick={templateImportStatus}>
                Import Status
              </Button>
            )}

            {utilsService.checkPerms({
              FX_IntegrationTemplate: ['create'],
            }) && (
                <Button leftIcon={<Plus  className="w-5 h-5"/>} onClick={createTemplate}>
                  Create New
                </Button>
              )}
          </div>
        </div>
      </div>

      {/* Main Panel */}
      <div className="px-6 py-8">
        <div className="bg-[--md-sys-color-surface-container-lowest] border border-gray-200 rounded-md">

          {/* Search and View Toggle Section */}
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-right justify-end">
              {/* Search Input */}
              <div className="w-full lg:flex-1 sm:max-w-sm md:max-w-sm lg:max-w-sm">
                <TextField
                  label=""
                  id="searchTemplateByName"
                  placeholder="Search by Template Name or Description"
                  value={searchValue}
                  prefix={<Search className="h-5 w-5" />}
                  onChange={e => handleChange({ input: e.target.value })}
                ></TextField>
              </div>

              {/* View Toggle */}
              <div className="w-full lg:w-auto flex sm:justify-start lg:justify-end">
                <ButtonGroup
                  className="btn-group"
                  value={showListView}
                  onChange={handleViewChange}
                  variant="outlined"
                  // size="small"
                  options={ViewOptions}
                />
              </div>
            </div>
          </div>

          {/* Filters Section */}

          <div className="px-4 py-4 md:py-5 border-b border-gray-200">
            <div className="flex flex-col xl:flex-row xl:items-stretch gap-4 xl:gap-6">
              <div className="flex-1">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 lg:gap-3">
                  {cfgOpt &&
                    Object.entries(cfgOpt || {}).map(
                      ([key, item]: [string, any], index) => {
                        const availableOptions = (config[item.label] || []).map((e: any) => e.name);
                        const selectedValue = selectedFilterValues[item.field];
                        const validSelectedValue = Array.isArray(selectedValue)
                          ? selectedValue.filter((val: string) => availableOptions.includes(val))
                          : [];

                        return (
                          <div
                            key={index}
                            className={`col-span-1 w-full min-w-0`}
                          >
                            <Select
                              label={item.label}
                              id={key}
                              key={key}
                              options={(config[item.label] || []).map((e: any) => ({
                                label: e.name,
                                value: e.name,
                              }))}
                              searchable
                              multiple
                              placeholder={item.placeholder}
                              value={validSelectedValue}
                              onChange={(options: any) =>
                                handleChange(
                                  {
                                    input: options?.map((e: string) => ({ name: e })),
                                    fieldName: item.field,
                                  },
                                  true
                                )
                              }
                            ></Select>
                          </div>
                        );
                      }
                    )}
                </div>
              </div>

              <div className="flex items-center gap-3 flex-shrink-0 xl:pt-6">
                {refresh && (
                  <Button size="icon" variant="outlined" onClick={getRefreshData}
                    iconShape="square"
                    iconVariant='outlined' aria-label="Refresh">
                    <RotateCw />
                  </Button>
                )}

                <Button variant="outlined" onClick={resetFilters}>
                  Reset Filters
                </Button>

                {requiredData?.selectedData?.length > 0 && (
                  <Button
                    variant="outlined"
                    leftIcon={<ArrowDownToLine  className="w-5 h-5"/>}
                    onClick={() => exportTemplate(requiredData.selectedData)}
                  >
                    Export
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Templates List/Grid View */}
          {showListView === 'list' ? (
            <TemplateList
              config={config}
              handler={getDataHandler}
              requiredData={requiredData}
              data={data}
              isLoading={isLoading}
            />
          ) : (
            <TemplateGrid handler={getDataHandler} data={data} />
          )}
        </div>
      </div>
    </div>
  );
}
