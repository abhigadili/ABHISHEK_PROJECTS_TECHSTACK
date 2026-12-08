import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import Drawer from '@mui/material/Drawer';
import { cloneDeep, get } from 'lodash';

// Assuming service imports are properly adjusted for React context
import {
    Template,
    InputBodyFieldDefs,
    InputFieldDefs,
    ResponseBodyFieldDefs,
    ResponseFieldDefs
} from '@/models/template';

import './create-template.scss';
import { Partner } from '@/models/partner';
import TemplatePropertiesTreeSection from './common/TemplatePropertiesTreeSelection';
import { DateFormatInfo, InputBodyProperties, InputFileProperties, InputFooterProperties, InputHeaderProperties, ResponseBodyProperties, ResponseFileProperties, ResponseFooterProperties, ResponseHeaderProperties, TemplateProperties } from './common';
import { ConfirmationDialog, DeleteButton, ErrorSidePanel } from '@/components/common';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { useDrawer } from '@/services/drawer/useDrawer';
import { useDynamicPipe } from '@/services/dynamic-pipe/useDynamicPipe';
import { useTemplates } from '@/services/templates/useTemplates';
import { useIntegrations } from '@/services/integrations/useIntegrations';
import { useService } from '@/services/service';
import { useAuth } from '@/services/auth/useAuth';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import { usePartners } from '@/services/partners/usePartners';
import { usePrograms } from '@/services/programs/usePrograms';
import { sharedConstants } from '@/constants';
import { ArrowLeft, Check, CircleCheckBig, Edit, FileText, Save, Share } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useCommonUtils } from '@/services/useCommonUtilService';

const CreateTemplate = () => {
    const defaultDateFormat = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z";
    const matDialog = useMatDialog();
    const [formGroup, setFormGroup] = useState<any>([]);
    const [showProperties, setShowProperties] = useState('template-properties');
    const [properties, setProperties] = useState<Template>(new Template());
    const [propertiesData, setPropertiesData] = useState<any>({});
    const [activeFieldDetails, setActiveFieldDetails] = useState<any>(null);
    const [data, setData] = useState<any>(null);
    const comparisionExclusionFields = ['partner'];
    const [errors, setErrors] = useState<any>([]);
    const [isEdit, setIsEdit] = useState(false);
    const [isView, setIsView] = useState(false);
    const [isRevision, setIsRevision] = useState(false);
    const [partners, setPartners] = useState<Partner[]>([]);
    const [enumData, setEnumData] = useState<any>({});
    const [config, setConfig] = useState<any>({});
    const [invalidDateTypeFormat, setInvalidDateTypeFormat] = useState<any>({});
    const [originalEnumData, setOriginalEnumData] = useState<any>({});
    const [rcxField, setRcxField] = useState('');
    const [isModified, setIsModified] = useState(false);
    const [deletePermission, setDeletePermission] = useState<boolean>(false);
    const [rcxSchemas, setRcxSchemas] = useState({});
    const [valueFields, setValueFields] = useState<any[]>([]);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isCopyRec, setIsCopyRec] = useState(false);
    const [isDragRec, setIsDragRec] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();
    const idParam = useParams<{ id: string }>();
    const [templateId, setTemplateId] = useState<string>(idParam.id ?? '');

    const drawerRef = useRef(null);
    const templatePropertiesTreeSectionRef = useRef<any>(null);

    // Service instances (would need proper React implementation)
    const alertService = useSnackbar();
    const pipeService: any = useDynamicPipe();
    const drawerService = useDrawer();
    const templatesService = useTemplates();
    const partnersService = usePartners();
    const programsService = usePrograms();
    const integrationsService = useIntegrations();
    const serviceInstance = useService();
    const auth = useAuth();
    const uiConfigService = useUiConfig();
    const utilsService = useUtils();
    const refPermissions = useRef<any>(null)
    const userPermissions = useSelector((state: any) => state.commonService?.permissions);
    const propertiesUseRef = useRef<Template | null>(null);
    const { isEqualObjects } = useCommonUtils();

    const propertiesMap: any = {
        'Input File': 'inputFileLayout',
        'Response File': 'responseFileLayout',
        'File Properties': 'fileProperties',
        'Header': 'headerFieldDefs',
        'Footer': 'footerFieldDefs',
        'Body': 'bodyFieldDefs',
    };

    const modelMap: any = {
        'Input File-Header': InputFieldDefs,
        'Input File-Body': InputBodyFieldDefs,
        'Input File-Footer': InputFieldDefs,
        'Response File-Header': ResponseFieldDefs,
        'Response File-Body': ResponseBodyFieldDefs,
        'Response File-Footer': ResponseFieldDefs,
    };

    useEffect(() => {
        const initializeComponent = async () => {
            const configData = await uiConfigService.getFormViewConfig('templates');
            setConfig(configData);
            setInvalidDateTypeFormat(configData?.invalidDateTypeFormat);

            const permCheck = await utilsService.checkPerms({ FX_IntegrationTemplate: ['delete'] });
            setDeletePermission(permCheck);

            const schemas = await serviceInstance.getSchema();
            setRcxSchemas(schemas || {});

            const propertiesData = await getIntegrationTemplate();
            setPropertiesData(propertiesData);

            // Check if it's edit or view mode
            const pathNames = location.pathname.split('/');
            setIsEdit(pathNames.includes('edit'));
            setIsView(pathNames.includes('detail'));

            if (propertiesData && isEdit) {
                propertiesData.status = 'Revision';
            }

            await getPartners();
            await getRequiredEnums();

            if (propertiesData && Object.keys(propertiesData).length > 1) {
                const clonedProperties = JSON.parse(JSON.stringify(propertiesData));
                setProperties(clonedProperties);
                setIsRevision(clonedProperties.status === 'Revision');

                if (clonedProperties?.inputFileLayout?.bodyFieldDefs?.length) {
                    let finalData = alignIndex(clonedProperties.inputFileLayout.bodyFieldDefs);
                    Object.assign(clonedProperties.inputFileLayout.bodyFieldDefs, finalData);
                    clonedProperties.inputFileLayout.bodyFieldDefs.forEach((bodyField: any) => {
                        if (bodyField?.rcxFieldArrLen > 0) {
                            bodyField.parentType = 'array';
                        } else if (bodyField.parentType) {
                            delete bodyField.parentType;
                        }
                    });
                }
                propertiesUseRef.current = { ...clonedProperties };
            }
            else {
                if (!propertiesUseRef.current) {
                    propertiesUseRef.current = { ...properties };
                }
            }
            drawerService.setDrawerState(false);
        };

        initializeComponent();
    }, []);

    useEffect(() => {
        const deletePermCheck = async () => {
            const permCheck = await utilsService.checkPerms({ FX_IntegrationTemplate: ['delete'] });
            setDeletePermission(permCheck);
        };
        if (!refPermissions.current && Object.keys(userPermissions).length > 0) {
            refPermissions.current = userPermissions;
            deletePermCheck();
        }
    }, [userPermissions])

    const openDateTimeDialog = () => {
        matDialog.open({ component: DateFormatInfo });
    }

    // Function implementations
    const getIntegrationTemplate = async (editTemplateId: string = '') => {
        if (editTemplateId || templateId) {
            const query = JSON.stringify({ _id: (editTemplateId || templateId) });
            const populate = JSON.stringify({ path: 'updatedBy', select: 'login' });

            try {
                const templates: any = await templatesService.getTemplates({ query, populate });
                return (templates || [{}])[0];
            } catch (err: any) {
                alertService.errorAlert(
                    (err && err.errorMessage) || sharedConstants.defaultErrorMessage
                );
            }
        }
        return {};
    };

    const alignIndex = (fields: any) => {
        const arrFieldIndexMap: any = {}, groupedFields: any = [];
        let index = -1;

        fields.forEach((field: any) => {
            if (field['arrField']) {
                let arrFieldIndex = arrFieldIndexMap[field['arrField'] + 'Index'];
                if (arrFieldIndex >= 0) {
                    groupedFields[arrFieldIndex].arrFields.push(field);
                } else {
                    arrFieldIndexMap[field['arrField'] + 'Index'] = ++index;
                    field['arrFields'] = [];
                    groupedFields.push(field);
                }
            } else {
                index++;
                groupedFields.push(field);
            }
        });

        let updatedSequence = 1;
        const finalBodyFields: any = [];

        groupedFields.forEach((field: any) => {
            let arrFields = [];
            if (field.arrFields?.length) {
                arrFields = field.arrFields;
                delete field.arrFields;
            }
            field.sequence = updatedSequence++;
            finalBodyFields.push(field);
            arrFields.forEach((field: any) => {
                field.sequence = updatedSequence++;
                finalBodyFields.push(field);
            });
        });

        return finalBodyFields;
    };

    const getPartners = async () => {
        try {
            const data: any = await partnersService.getPartners({ select: 'name' });
            setPartners(data.sort((a: any, b: any) => a.name.localeCompare(b.name)));
        } catch (err: any) {
            alertService.errorAlert(
                (err && err.errorMessage) || sharedConstants.defaultErrorMessage
            );
        }
    };

    const getRequiredEnums = async () => {
        const queryObj = {
            query: JSON.stringify({
                type: {
                    $in: ['RCXProcess', 'MathFuncs', 'DataType', 'DateFormatType', 'TransformType'],
                },
                lang: 'en',
            }),
            select: 'label,value,type,data,context',
        };

        const enums: any = await programsService.getEnums(queryObj);
        const enumDataCopy: any = {};
        const originalEnumDataCopy: any = {};

        enums.forEach((x: any) => {
            if (!enumDataCopy[x.type]) {
                enumDataCopy[x.type] = [];
            }
            if (!originalEnumDataCopy[x.type]) {
                originalEnumDataCopy[x.type] = [];
            }
            originalEnumDataCopy[x.type].push(x);
            enumDataCopy[x.type].push(x);
        });

        setEnumData(enumDataCopy);
        setOriginalEnumData(originalEnumDataCopy);
    };

    const onMenuClick = (activeDetails: any, isExistingBodyRecord: boolean = false, isDeleteRecord: boolean = false) => {
        setActiveFieldDetails(activeDetails);
        if (isExistingBodyRecord) {
            setIsAdding(true);
            setTimeout(() => { setIsAdding(false); }, 10);
        }

        if (isDeleteRecord) {
            setIsDeleting(true);
        }
        else {
            setIsDeleting(false);
        }

        const selectProperties: any = getSelectedProperty(activeDetails);
        let value;
        if (activeDetails.activeFieldName === 'Add') {
            value = getNewFieldConf(activeDetails, activeDetails?.uniqueRowIndex, activeDetails?.sequence)
            //value = { "uniqueRowIndex": activeDetails?.uniqueRowIndex ?? '-1', "fieldName": "New Field", "sequence": activeDetails.sequence ?? 1, "fixedLength": 0, "dataType": "String", "format": "", "required": false, "editable": false, "autoFixable": false, "uniqueKeyFlag": false, "sysDate": false, "uuid": false, "fromFile": true };
        }
        else {
            const par1 = activeDetails.activeFileName;
            const par2 = activeDetails?.activeSectionName;
            if (par2) {
                const key =
                    propertiesMap[par1.toString()] +
                    '.' +
                    propertiesMap[par2.toString()];
                value = get(properties, key);
                if (!key.includes('fileProperties')) {
                    const index = isAdding ? 0 : activeDetails.activeIndex || 0;
                    value = value[index] ?? value[0];
                }
            } else {
                value = properties;
            }
        }


        setShowProperties(selectProperties.toLowerCase().replaceAll(' ', '-'));
        setData(JSON.parse(JSON.stringify(value || {})));
    };

    const getSelectedProperty = (activeFieldDetails: any) => {
        return `${activeFieldDetails.activeFileName}${activeFieldDetails?.activeSectionName
            ? '-' + activeFieldDetails?.activeSectionName
            : ''
            }`;
    };

    // In the updateNodeData function in CreateTemplate.tsx

    const updateNodeData = (
        argActiveFieldDetails: any,
        isAdding: any,
        duplicated = false,
        dragged = false
    ) => {
        const selectProperties = getSelectedProperty(argActiveFieldDetails);
        const keys = selectProperties.split('-');
        const isInput = keys[0].startsWith('Input');
        const component = keys[1];
        setIsAdding(isAdding);
        setTimeout(() => { setIsAdding(false); }, 10);

        setIsCopyRec(duplicated);
        setTimeout(() => { setIsCopyRec(false); }, 10);
        setIsDragRec(dragged);

        // const propertiesToUpdate: any = cloneDeep(properties);
        const propertiesToUpdate: any = JSON.parse(JSON.stringify(properties));
        let finalKey = propertiesToUpdate[(isInput ? 'input' : 'response') + 'FileLayout'][
            component.toLowerCase() + 'FieldDefs'
        ];

        // Handle dragging nodes
        if (dragged) {
            if (argActiveFieldDetails?.prevIndex !== undefined &&
                argActiveFieldDetails?.currIndex !== undefined) {
                const prevValue = finalKey.splice(argActiveFieldDetails.prevIndex, 1);
                finalKey.splice(argActiveFieldDetails.currIndex, 0, prevValue[0]);
                setData(finalKey[argActiveFieldDetails.currIndex]);
                // Ensure sequence numbers are updated
                finalKey.forEach((node: any, i: any) => (node.sequence = i + 1));

                if (isInput && component.toLowerCase() === 'body') {
                    templatePropertiesTreeSectionRef.current?.generateTree(
                        argActiveFieldDetails.currIndex,
                        argActiveFieldDetails.arrayElement
                    );
                }
                setProperties(propertiesToUpdate);
                return;
            }
        }

        // Handle adding, removing, duplicating nodes
        if (!duplicated) {
            if (isAdding) {
                // Create a new node with default values
                const value = Object.assign({}, new modelMap[selectProperties]());
                value.sequence = finalKey.length + 1;
                value.uniqueRowIndex = argActiveFieldDetails.uniqueRowIndex;
                finalKey.push(value);
                setData(value);
                argActiveFieldDetails.activeIndex = finalKey.length - 1;
            } else {
                if (argActiveFieldDetails.isDeletedElement) {
                    const par1 = argActiveFieldDetails.activeFileName;
                    const par2 = argActiveFieldDetails?.activeSectionName;
                    if (par2) {
                        const key1: keyof Template = propertiesMap[par1.toString()];
                        const key2 = propertiesMap[par2.toString()];
                        console.log('key', key1, key2);
                        console.log('properties', properties);
                        if (properties && key1 && key2 && argActiveFieldDetails.uniqueRowIndex) {
                            if (properties[key1] && properties[key1][key2]) {
                                properties[key1][key2] = properties[key1][key2].filter((e: Template) => e.uniqueRowIndex !== argActiveFieldDetails.uniqueRowIndex);
                            }
                        }
                        // setData(properties[key1][key2][0]);
                        setTimeout(() => {
                            if (finalKey.length > 0 && properties[key1][key2].length > 0) {
                                setData(properties[key1][key2][0])
                            }
                        }, 100);

                        console.log('key2', key1, key2);
                    }
                }
                else {
                    if (argActiveFieldDetails.removedIndex === -1) {
                        // Remove first node (rarely used case)
                        finalKey.splice(0, 1);
                        const value = Object.assign({}, new modelMap[selectProperties]());
                        value.sequence = finalKey.length + 1;
                        value.uniqueRowIndex = argActiveFieldDetails.uniqueRowIndex;
                        finalKey.push(value);
                    } else if (argActiveFieldDetails.removedIndex !== undefined) {
                        // Remove node at specific index
                        finalKey.splice(argActiveFieldDetails.removedIndex, 1);
                        // Re-sequence the nodes
                        finalKey.forEach((node: any, i: any) => (node.sequence = i + 1));

                        // Select an appropriate node after deletion
                        const newIndex = Math.min(argActiveFieldDetails.removedIndex, finalKey.length - 1);
                        if (newIndex >= 0) {
                            setData(finalKey[newIndex]);
                            argActiveFieldDetails.activeIndex = newIndex;
                        } else if (finalKey.length > 0) {
                            setData(finalKey[0]);
                            argActiveFieldDetails.activeIndex = 0;
                        } else {
                            setData({});
                            argActiveFieldDetails.activeIndex = -1;
                        }
                    }
                }

            }
        } else {
            // Handle duplication
            // const value = Object.assign({}, finalKey[activeFieldDetails.copiedIndex]);
            activeFieldDetails.activeIndex = argActiveFieldDetails.activeIndex;
            setActiveFieldDetails(activeFieldDetails);
            if (finalKey[argActiveFieldDetails.copiedIndex]) {
                const value = JSON.parse(JSON.stringify(finalKey[argActiveFieldDetails.copiedIndex]));
                value.uniqueRowIndex = argActiveFieldDetails.uniqueRowIndex;

                if (argActiveFieldDetails.nestedActiveSectionName) {
                    // Handle nested section duplication
                    let finalData: any = [], isSequenceUpdated = false, sequence = argActiveFieldDetails.activeIndex + 1;
                    finalKey.forEach((key: any) => {
                        if (key.sequence === argActiveFieldDetails.activeIndex + 1) {
                            isSequenceUpdated = true;
                            value.sequence = sequence;
                            finalData.push(value);
                        }
                        if (isSequenceUpdated) {
                            key.sequence = ++sequence;
                        }
                        finalData.push(key);
                        return key;
                    });

                    propertiesToUpdate[(isInput ? 'input' : 'response') + 'FileLayout'][
                        component.toLowerCase() + 'FieldDefs'
                    ] = finalData;
                    finalKey = propertiesToUpdate[(isInput ? 'input' : 'response') + 'FileLayout'][
                        component.toLowerCase() + 'FieldDefs'
                    ];
                } else {
                    // Regular duplication
                    value.sequence = finalKey.length + 1;
                    finalKey.push(value);
                }
                setData(value);
            }
        }
        if (!argActiveFieldDetails.isDeletedElement) {
            // Update the property tree in the parent component
            setProperties(propertiesToUpdate);
        }
    }

    const deleteByIndex = (arr: any, indexToRemove: any, index?: any) => {
        const key = index || 'index';
        return arr.filter((ele: any) => {
            if (ele?.children?.length) {
                let res = ele.children.filter((e: any) => {
                    if (e[key] !== indexToRemove) {
                        return e;
                    }
                    return false;
                });
                if (res.length) {
                    ele.children = res;
                    return ele;
                }
            } else if (ele[key] !== indexToRemove) {
                return ele;
            }
            return false;
        });
    };

    const getFormattedDate = (dateTime: any) => {
        if (dateTime) {
            return pipeService.pipes.dateTimeFormat(dateTime);
        }
        return '';
    };

    const getClassName = () => {
        return `status status-${properties.status
            ?.toLowerCase()
            .split(' ')
            .join('')}`;
    };

    const handleIsModifiedChange = (isModifiedVal: boolean) => {
        //setIsModified(isModifiedVal);
    };

    const navigateTo = () => {
        if (location.state?.source !== 'templates') {
            navigate(-1);
        } else {
            navigate('/templates/list');
        }
    };

    const checkForSavedChanges = () => {
        if (propertiesUseRef.current) {
            const currentFormroup = JSON.parse(JSON.stringify(propertiesUseRef.current));
            const modifedFormGroup = utilsService.removeEmptyFields({ ...properties ?? {} });
            const previousFormGroup = utilsService.removeEmptyFields({ ...currentFormroup ?? {} });
            if (!isEqualObjects(JSON.parse(JSON.stringify(modifedFormGroup)), JSON.parse(JSON.stringify(previousFormGroup)))) {
                const confirmed = canDeactivate();
                if (!confirmed) {
                    return; // Stop navigation if user cancels
                }
            }
            else {
                navigateTo();
            }
        }
        else {
            navigateTo();
        }
    };

    const onDrawerClosed = () => {
        drawerService.setDrawerState(false);
        setDrawerOpen(false);
    };

    const closeErrorPanel = () => {
        if (drawerService.getDrawerState()) {
            drawerService.setDrawerState(false);
            setDrawerOpen(false);
        }
    };

    const validate = async () => {
        closeErrorPanel();
        try {
            await templatesService.postIntegrationTemplate(
                utilsService.filterTemplateData(JSON.parse(JSON.stringify(properties))),
                isEdit,
                true
            );

            if (drawerService.getDrawerState()) {
                drawerService.setDrawerState(false);
                setDrawerOpen(false);
            }

            alertService.successAlert('Template validation successful');
        } catch (err: any) {
            const errorsList = (err?.errors ?? err?.response?.data?.errors) || [];
            setErrors(errorsList);

            if (errorsList.length) {
                if (!drawerService.getDrawerState()) {
                    drawerService.setDrawerState(true);
                    setDrawerOpen(true);
                }
            } else {
                alertService.errorAlert('Template validation failed');
            }
        }
    };

    const testFile = () => {
        closeErrorPanel();
        matDialog.open({
            component: ConfirmationDialog,
            data: {
                confirmationButton: 'Test',
                schema: 'Validation',
                getInput: true,
                header: 'Upload Sample File',
                placeHolder: 'Upload Sample File',
                inputType: 'file',
                dialogType: 'testFile',
                confirmationWithData: confirmationWithData,
            }
        })
    };

    const confirmationWithData = async (data: any, file: any) => {
        try {
            if (file) {
                const formData = new FormData();
                formData.append('file', file, file.name);
                formData.append('templateId', properties._id);
                await templatesService.validateFile(formData);
                alertService.successAlert(sharedConstants.fileValidationSuccess);
            }
        } catch (err: any) {
            const errorsList = (err?.errors ?? err?.response?.data?.errors) || [];
            setErrors(errorsList);

            if (errorsList.length) {
                if (!drawerService.getDrawerState()) {
                    drawerService.setDrawerState(true);
                    setDrawerOpen(true);
                }
            } else {
                alertService.errorAlert(
                    err.errorMessage || sharedConstants.fileValidationFail
                );
            }
        }
    };

    const publish = () => {
        const updatedProperties = { ...properties, status: 'Published' };
        setProperties(updatedProperties);
        save(true);
    };

    const save = async (fromPublish?: boolean) => {
        closeErrorPanel();
        let updatedProperties = { ...properties };

        if (!fromPublish) {
            updatedProperties.status = 'Revision';
            setProperties(updatedProperties);
        }

        try {
            updatedProperties.partner =
                updatedProperties.partner?._id || updatedProperties.partner;

            const filteredData = utilsService.filterTemplateData(
                JSON.parse(JSON.stringify(updatedProperties))
            );

            let templateProperties: any = await templatesService.postIntegrationTemplate(
                filteredData,
                isEdit,
                false
            );

            setTemplateId(templateProperties._id ?? '');

            let userDetails = await auth.getUser();
            if (userDetails.id === updatedProperties?.updatedBy?._id) {
                updatedProperties.updatedBy.login = userDetails.login;
                templateProperties = updatedProperties;
            } else {
                templateProperties = await getIntegrationTemplate(templateProperties._id ?? '');
                const updatedByChanged =
                    updatedProperties.updatedBy?._id !== templateProperties.updatedBy?._id;
                updatedProperties.updatedBy = templateProperties.updatedBy;

                if (updatedByChanged) {
                    setPropertiesData(templateProperties);
                    setProperties({ ...templateProperties });
                }
            }

            alertService.successAlert(
                `Template successfully ${fromPublish ? 'published' : 'saved'}`
            );

            setIsModified(false);

            if (fromPublish) {
                navigate('/templates/list', {
                    state: { disableDeactivateGuard: true }
                });
            } else {
                if (templateProperties?.inputFileLayout?.bodyFieldDefs?.length) {
                    templateProperties.inputFileLayout.bodyFieldDefs.forEach(
                        (bodyField: any) => {
                            if (bodyField?.rcxFieldArrLen > 0) {
                                bodyField.parentType = 'array';
                            } else if (bodyField.parentType) {
                                delete bodyField.parentType;
                            }
                        }
                    );
                }

                setProperties(templateProperties);
                setPropertiesData(templateProperties);

                navigate(`/templates/edit/${templateProperties._id}`, {
                    state: {
                        source: 'templates',
                    }
                });
            }
        } catch (err: any) {
            setProperties({ ...properties, status: 'Revision' });
            setErrors((err?.errors ?? err?.response?.data?.errors) || []);

            if (!drawerService.getDrawerState()) {
                drawerService.setDrawerState(true);
                setDrawerOpen(true);
            }
        }
    };

    const editTemplate = (row: any) => {
        row.status = 'Revision';
        navigate(`/templates/edit/${row._id}`, { state: { properties: row } });
    };

    const edit = async () => {
        const row = JSON.parse(JSON.stringify(properties));
        const query = JSON.stringify({ template: row._id });

        const depIntegrations: any = await integrationsService.getIntegrations({ query });
        const validStatuses = ['Paused', 'Publish Pending', 'Published'];
        const hasValidIntegrationStatus = depIntegrations.some((item: any) =>
            validStatuses.includes(item.status)
        );

        if (row.status === 'Published' && depIntegrations.length) {
            if (hasValidIntegrationStatus) {
                matDialog.open({
                    component: ConfirmationDialog,
                    data: {
                        schema: 'Warning',
                        content: `Unable to edit template <strong>${row.name}</strong>, as it is used in one or more integrations.`,
                        confirmButton: 'Close',
                        disableCancelButton: true,
                    }
                });
            } else {
                matDialog.open({
                    component: ConfirmationDialog,
                    data: {
                        schema: 'Warning',
                        content: `The template <strong>${row.name}</strong> is currently utilized in one or more integrations, meaning that any modifications to the template will impact the execution of these integrations. Would you like to proceed?`,
                        confirmButton: 'Yes',
                        cancelButton: 'Cancel',
                        confirmation: () => editTemplate(row),
                    }
                });
            }
        } else {
            editTemplate(row);
        }
    };

    const deleteTemplate = () => {
        if (!deletePermission) {
            return;
        }

        matDialog.open({
            component: ConfirmationDialog,
            data: {
                data: properties,
                schema: 'Delete Template',
                content: `Are you sure that you want to delete <strong>${properties.name}</strong>?`,
                confirmButton: 'Yes, Delete',
                cancelButton: 'No',
                confirmation: confirmationDeletion,
            }
        })
    };

    const confirmationDeletion = async (row: any) => {
        try {
            await templatesService.deleteTemplates(row);
            alertService.successAlert('Template deleted successfully');
            setIsModified(false);
            navigateTo();
        } catch (err: any) {
            alertService.errorAlert(
                err.errorMessage || 'Cannot delete template'
            );
        }
    };

    const openDialog = () => {
        // Open date format info dialog
        // Dialog implementation would be different in React
    };

    const resetFormat = () => {
        if (data) {
            const updatedData = { ...data };
            updatedData.format = '';

            if (updatedData.transform) {
                delete updatedData.transform;
                delete updatedData.transformExpr;
                delete updatedData.transformExprField;
            }

            if (updatedData.dataType === 'Number') {
                updatedData.format = '0';
                updatedData.minValue = '1';
                updatedData.maxValue = '10';
            }

            if (updatedData.dataType === 'Date') {
                updatedData.format = defaultDateFormat;
            }

            if (updatedData.dataType === 'Date' && updatedData.transform === 'DateTransform') {
                updatedData.transformExpr = updatedData.transformExpr || defaultDateFormat;
            }

            setData(updatedData);

            if (properties?.inputFileLayout?.bodyFieldDefs) {
                const propsClone = cloneDeep(properties);
                const fieldIndex = propsClone.inputFileLayout.bodyFieldDefs.findIndex(
                    field => field.sequence === updatedData.sequence
                );

                if (fieldIndex !== -1) {
                    propsClone.inputFileLayout.bodyFieldDefs[fieldIndex] = { ...updatedData };
                    setProperties(propsClone);
                }
            }
        }
    };

    const removeControl = (formGroupObj: any, field: string) => {
        if (formGroupObj && field) {
            delete formGroupObj.value?.[field];
        }
    };

    const resetTransform = (formGroupObj: any, item: any, updatedValue: any, source: any) => {
        if (data && source === 'fromSelectionChange') {
            setFormGroup(formGroupObj);

            const updatedData = { ...data };

            item.fieldsToDelete?.forEach((field: any) => {
                delete updatedData[field];
                // formGroupObj.removeControl(field);
                removeControl(formGroupObj, field);
            });

            updatedData[item.field] = updatedValue;

            if (updatedData.dataType === 'Date' && updatedData.transform === 'DateTransform') {
                updatedData.transformExpr = defaultDateFormat;
                updatedData.transformExprField = defaultDateFormat;
            }

            setData(updatedData);
        } else if (source === 'fromHandleChange') {
            setFormGroup(formGroupObj);

            const updatedData = { ...data };

            item.fieldsToDelete?.forEach((field: any) => {
                delete updatedData[field];
                // formGroupObj.removeControl(field);
                removeControl(formGroupObj, field);
            });

            delete updatedData[item.field];
            setData(updatedData);
        }

        if (properties?.inputFileLayout?.bodyFieldDefs) {
            const propsClone = cloneDeep(properties);
            const fieldIndex = propsClone.inputFileLayout.bodyFieldDefs.findIndex(
                field => field.sequence === data.sequence
            );

            if (fieldIndex !== -1) {
                propsClone.inputFileLayout.bodyFieldDefs[fieldIndex] = { ...data };
                setProperties(propsClone);
            }
        }
    };

    const resetFixedLenth = () => {
        // Implementation of resetFixedLenth if needed
    };

    const updateFormGroup = (formGroupObj: any, key?: string) => {
        setFormGroup(formGroupObj);

        let rcxProcess: any = properties.rcxProcess;
        if (rcxField !== rcxProcess && enumData?.DateFormatType?.length && originalEnumData?.DateFormatType?.length) {
            setRcxField(rcxProcess);

            const updatedEnumData = { ...enumData };
            if (Object.keys(invalidDateTypeFormat).includes(rcxProcess)) {
                updatedEnumData.DateFormatType = originalEnumData.DateFormatType.filter((dateFormat: any) => {
                    if (!invalidDateTypeFormat[rcxProcess].includes(dateFormat.label)) {
                        return dateFormat;
                    }
                    return false;
                });
            } else {
                updatedEnumData.DateFormatType = originalEnumData.DateFormatType;
            }

            setEnumData(updatedEnumData);
        }

        if (key) {
            const splitKeys = key.split('.');

            const propsClone: any = cloneDeep(properties);

            if (splitKeys[1]) {
                if (Array.isArray(propsClone[splitKeys[0]][splitKeys[1]])) {
                    const validIndex = templatePropertiesTreeSectionRef.current?.arrFieldArrange(data);
                    //   const formData = formGroupObj.getRawValue();
                    const formData = formGroupObj?.value ?? {};

                    const updatedData = {
                        ...propsClone[splitKeys[0]][splitKeys[1]][activeFieldDetails.activeIndex],
                        ...formData
                    };

                    // Handle transform data properly
                    if (updatedData.transform) {
                        if (updatedData.transform === 'DateTransform' && updatedData.dataType === 'Date') {
                            updatedData.transformExpr = updatedData.transformExpr || defaultDateFormat;
                            updatedData.transformExprField = updatedData.transformExpr;
                        } else if (updatedData.transform === 'JoinTransform' || updatedData.transform === 'MappingTransform') {
                            updatedData.transformExpr = updatedData.transformExpr || '';
                            updatedData.transformExprField = updatedData.transformExprField || '';
                        }
                    }

                    propsClone[splitKeys[0]][splitKeys[1]][
                        activeFieldDetails.activeIndex
                    ] = updatedData;

                    if (validIndex && activeFieldDetails.activeIndex !== validIndex) {
                        const val = propsClone[splitKeys[0]][splitKeys[1]].splice(activeFieldDetails.activeIndex, 1);
                        propsClone[splitKeys[0]][splitKeys[1]].splice(validIndex, 0, val[0]);

                        let sequence = 0;
                        propsClone[splitKeys[0]][splitKeys[1]].forEach((ele: any) => {
                            ele.sequence = ++sequence;
                        });

                        setData(val[0]);

                        let arrField = false;
                        const updatedActiveFieldDetails = { ...activeFieldDetails };
                        updatedActiveFieldDetails.activeIndex = validIndex;
                        updatedActiveFieldDetails.activeFieldName = val[0].fieldName;

                        if (val[0].arrField) {
                            updatedActiveFieldDetails.nestedActiveSectionName = val[0].arrField;
                            arrField = true;
                        } else {
                            delete updatedActiveFieldDetails.nestedActiveSectionName;
                        }

                        setActiveFieldDetails(updatedActiveFieldDetails);
                        templatePropertiesTreeSectionRef.current?.generateTree(validIndex, arrField);
                    }
                } else {
                    //   const formData = formGroupObj.getRawValue();
                    const formData = formGroupObj?.value ?? {};

                    const updatedData = {
                        ...propsClone[splitKeys[0]][splitKeys[1]],
                        ...formData
                    };

                    propsClone[splitKeys[0]][splitKeys[1]] = updatedData;
                }
            } else {
                // const formData = formGroupObj.getRawValue();
                const formData = formGroupObj?.value ?? {};

                const updatedData = {
                    ...propsClone[key],
                    ...formData
                };

                propsClone[key] = updatedData;
            }

            setProperties(propsClone);
        }
    };

    const canDeactivate = (): boolean => {
        const dialogRef = matDialog.open({
            component: ConfirmationDialog,
            data: {
                schema: 'Unsaved Changes',
                content: `There are unsaved changes. Exit without saving?`,
                confirmButton: 'Proceed',
                cancelButton: 'Cancel',
                confirmation: navigateTo
            },
        });
        return dialogRef.isDialogClose();
    }

    const markAsTouched = () => {
        Object.keys(formGroup?.controls || []).forEach((controlName) => {
            formGroup.get(controlName).markAsTouched();
        });
    };

    const getNewFieldConf = (argActiveFieldDetails: any, uniqueRowIndex: string, sequence: number) => {
        const modelMapDtls = getSelectedProperty(argActiveFieldDetails);
        if (modelMapDtls === 'Input File-Body') {
            return { "uniqueRowIndex": uniqueRowIndex ?? '-1', "fieldName": "New Field", "sequence": sequence ?? 1, "fixedLength": 0, "dataType": "String", "format": "", "required": false, "editable": false, "autoFixable": false, "uniqueKeyFlag": false, "sysDate": false, "uuid": false, "fromFile": true };
        }
        else if (modelMapDtls === 'Response File-Body') {
            return { "uniqueRowIndex": uniqueRowIndex ?? '-1', "fieldName": "New Field", "sequence": sequence ?? 1, "fixedLength": 0, "dataType": "String", "format": "", "transform": "", "value": "" };
        }

    }

    // Handlers object
    const handlers = {
        openDialog: openDateTimeDialog,
        resetFormat: resetFormat,
        resetTransform: resetTransform,
        resetFixedLenth: resetFixedLenth,
        handleIsModifiedChange: handleIsModifiedChange,
    };

    return (
        <div className="create-template">
            {/* Updated header based on screenshot */}
            <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200">
                <div className="flex items-center gap-3">
                    <button
                        onClick={checkForSavedChanges}
                        className="p-2 rounded-full hover:bg-gray-100"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <div className="text-sm text-gray-600">Templates</div>
                        <h1 className="text-lg font-semibold">{properties.name}</h1>
                    </div>
                </div>
                <div className="flex items-center gap-3">

                    <button
                        className="text-sm bg-[#0b4a87] hover:bg-[#0b4a87] text-[#ffffff] px-4 py-2 rounded flex items-center disabled:bg-[#F2F4F7] disabled:text-[#9AA4B2]"
                        onClick={testFile} disabled={(!isView && !formGroup.valid) || !properties || !properties._id}
                    >
                        <Share className="w-5 h-5 mr-2" />
                        Test File
                    </button>

                    {!isView && (
                        <>
                            <button
                                className="text-sm bg-[#0b4a87] hover:bg-[#0b4a87] text-[#ffffff] px-4 py-2 rounded flex items-center disabled:bg-[#F2F4F7] disabled:text-[#9AA4B2]"
                                onClick={validate} disabled={!formGroup.valid}
                            >
                                <CircleCheckBig className="w-5 h-5 mr-2" />
                                Validate
                            </button>

                            <button
                                className="text-sm bg-[#0b4a87] hover:bg-[#0b4a87] text-[#ffffff] px-4 py-2 rounded flex items-center disabled:bg-[#F2F4F7] disabled:text-[#9AA4B2]"
                                onClick={() => save()} disabled={!formGroup.valid}
                            >
                                <Save className="w-5 h-5 mr-2" />
                                Save
                            </button>

                            <button
                                className="text-sm bg-[#f36c21] hover:bg-[#f36c21] text-[#ffffff] px-4 py-2 rounded flex items-center disabled:bg-[#F2F4F7] disabled:text-[#9AA4B2]"
                                onClick={publish} disabled={!formGroup.valid}
                            >
                                <Share className="w-5 h-5 mr-2" />
                                Publish
                            </button>
                        </>
                    )}

                    {isView && (
                        <button
                            className="text-sm bg-[#0b4a87] hover:bg-[#0b4a87] text-[#ffffff] px-4 py-2 rounded flex items-center disabled:bg-[#F2F4F7] disabled:text-[#9AA4B2]"
                            onClick={edit} disabled={!utilsService.checkPerms({ FX_IntegrationTemplate: ['update'] })}
                        >
                            <Edit className="w-5 h-5 mr-2" />
                            Edit
                        </button>
                    )}
                </div>
            </header>

            {/* Main content area - updated styling based on screenshot */}
            <div className="p-6 bg-gray-50 min-h-screen">
                <div className="bg-white rounded-md shadow-sm border border-[#EAECF0]">
                    {/* Template Configuration Header */}
                    <div className="p-4 border-b border-[#EAECF0]">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-row items-center ">
                                <h2 className="text-lg font-semibold">Template Configuration</h2>
                                <div className="flex items-center gap-2 ml-3">
                                    <span className="inline-flex items-center px-2 py-1 rounded-md border border-orange-500 text-orange-700 text-xs font-medium bg-white">
                                        {properties.status}
                                    </span>

                                    {!isView && (
                                        <span className="inline-flex items-center px-2 py-1 rounded-md border border-orange-500 text-orange-700 text-xs font-medium bg-white">
                                            Edit Mode
                                        </span>
                                    )}

                                    {isView && (
                                        <span className="inline-flex items-center px-2 py-1 rounded-md border border-orange-500 text-orange-700 text-xs font-medium bg-white">
                                            View Mode
                                        </span>
                                    )}
                                </div>
                            </div>

                            {isEdit && (
                                <div className="text-right">
                                    <div className="text-sm text-gray-500">Last Updated By</div>
                                    <div className="flex items-center mt-1 text-sm text-gray-700">
                                        <span className="font-medium">{properties?.updatedBy?.login}</span>
                                        <span className="mx-2 text-gray-400">•</span>
                                        <span>{getFormattedDate(properties?.updatedAt)}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Main content area with template properties */}
                    <div className="flex border-t border-[#EAECF0]">
                        {/* Left sidebar for tree navigation */}
                        <div className="w-1/4 border-r border-[#EAECF0] min-h-[500px]">
                            <TemplatePropertiesTreeSection
                                onMenuClick={onMenuClick}
                                updateNodeData={updateNodeData}
                                deleteByIndex={deleteByIndex}
                                properties={properties}
                                isView={isView}
                                isvalidForm={formGroup.valid}
                                handlers={handlers}
                                validateForm={markAsTouched}
                            />
                        </div>

                        {/* Right content area for template properties */}
                        <div className={`w-3/4 p-6 bg-white ${drawerOpen ? 'panel-open' : ''}`}>
                            {showProperties === 'template-properties' && (
                                <TemplateProperties
                                    properties={properties}
                                    partners={partners}
                                    enumData={enumData}
                                    handlers={handlers}
                                    onFormStatusChange={(formGroup) => updateFormGroup(formGroup)}
                                />
                            )}

                            {/* All other property components remain the same */}
                            {/* Input File Properties */}
                            {showProperties === 'input-file-file-properties' && (
                                <InputFileProperties
                                    properties={properties}
                                    activeFieldDetails={activeFieldDetails}
                                    data={data}
                                    handlers={handlers}
                                    onFormStatusChange={(formGroup) => updateFormGroup(formGroup, 'inputFileLayout.fileProperties')}
                                />
                            )}

                            {/* Other components remain unchanged */}
                            {showProperties === 'input-file-header' && (
                                <InputHeaderProperties
                                    properties={properties}
                                    activeFieldDetails={activeFieldDetails}
                                    data={data}
                                    enumData={enumData}
                                    handlers={handlers}
                                    isAddingNew={isAdding}
                                    isDeletingRec={isDeleting}
                                    isCopyRec={isCopyRec}
                                    isDragRec={isDragRec}
                                    onFormStatusChange={(formGroup) => updateFormGroup(formGroup, 'inputFileLayout.headerFieldDefs')}
                                />
                            )}
                            {showProperties === 'input-file-body' && (
                                <InputBodyProperties
                                    properties={properties}
                                    rcxSchemas={rcxSchemas}
                                    data={data}
                                    enumData={enumData}
                                    handlers={handlers}
                                    isAddingNew={isAdding}
                                    isDeletingRec={isDeleting}
                                    isCopyRec={isCopyRec}
                                    isDragRec={isDragRec}
                                    onFormStatusChange={(formGroup) => updateFormGroup(formGroup, 'inputFileLayout.bodyFieldDefs')}
                                />
                            )}
                            {showProperties === 'input-file-footer' && (
                                <InputFooterProperties
                                    properties={properties}
                                    activeFieldDetails={activeFieldDetails}
                                    data={data}
                                    enumData={enumData}
                                    handlers={handlers}
                                    isAddingNew={isAdding}
                                    isDeletingRec={isDeleting}
                                    isCopyRec={isCopyRec}
                                    isDragRec={isDragRec}
                                    onFormStatusChange={(formGroup) => updateFormGroup(formGroup, 'inputFileLayout.footerFieldDefs')}
                                />
                            )}
                            {showProperties === 'response-file-file-properties' && (
                                <ResponseFileProperties
                                    properties={properties}
                                    activeFieldDetails={activeFieldDetails}
                                    data={data}
                                    handlers={handlers}
                                    onFormStatusChange={(formGroup) => updateFormGroup(formGroup, 'responseFileLayout.fileProperties')}
                                />
                            )}
                            {showProperties === 'response-file-header' && (
                                <ResponseHeaderProperties
                                    enumData={enumData}
                                    properties={properties}
                                    activeFieldDetails={activeFieldDetails}
                                    data={data}
                                    handlers={handlers}
                                    valueFields={valueFields}
                                    isAddingNew={isAdding}
                                    isDeletingRec={isDeleting}
                                    isCopyRec={isCopyRec}
                                    isDragRec={isDragRec}
                                    onFormStatusChange={(formGroup) => updateFormGroup(formGroup, 'responseFileLayout.headerFieldDefs')}
                                />
                            )}
                            {showProperties === 'response-file-body' && (
                                <ResponseBodyProperties
                                    enumData={enumData}
                                    properties={properties}
                                    activeFieldDetails={activeFieldDetails}
                                    data={data}
                                    handlers={handlers}
                                    isAddingNew={isAdding}
                                    isDeletingRec={isDeleting}
                                    isCopyRec={isCopyRec}
                                    isDragRec={isDragRec}
                                    valueFields={valueFields}
                                    onFormStatusChange={(formGroup) => updateFormGroup(formGroup, 'responseFileLayout.bodyFieldDefs')}
                                />
                            )}
                            {showProperties === 'response-file-footer' && (
                                <ResponseFooterProperties
                                    enumData={enumData}
                                    properties={properties}
                                    activeFieldDetails={activeFieldDetails}
                                    data={data}
                                    handlers={handlers}
                                    valueFields={valueFields}
                                    isAddingNew={isAdding}
                                    isDeletingRec={isDeleting}
                                    isCopyRec={isCopyRec}
                                    isDragRec={isDragRec}
                                    onFormStatusChange={(formGroup) => updateFormGroup(formGroup, 'responseFileLayout.footerFieldDefs')}
                                />
                            )}
                        </div>
                    </div>
                    <div className="delete-container">
                        {/* Delete button container */}
                        {(isEdit || isView) && (
                            <div className="p-6 border-t border-gray-200">
                                <DeleteButton
                                    disabled={!deletePermission}
                                    onClick={deleteTemplate}>
                                    Delete Template
                                </DeleteButton>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Drawer for errors */}
            <Drawer
                ref={drawerRef}
                className="drawer-sidenav"
                anchor="right"
                open={drawerOpen}
                hideBackdrop={true}
                onClose={onDrawerClosed}>
                <ErrorSidePanel
                    drawer={drawerRef.current}
                    errors={errors}
                />
            </Drawer>
        </div>
    );
};

export default CreateTemplate;