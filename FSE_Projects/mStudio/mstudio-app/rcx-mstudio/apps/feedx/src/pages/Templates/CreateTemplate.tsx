import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { cloneDeep, get } from 'lodash';

import { Template, InputBodyFieldDefs, InputFieldDefs, ResponseBodyFieldDefs, ResponseFieldDefs } from '@/models/template';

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
import { ArrowLeft, CircleCheckBig, Clock4, Edit, Save, Share, Upload } from 'lucide-react';
import { IconButton } from '@mui/material';
import { useSelector } from 'react-redux';
import { useCommonUtils } from '@/services/useCommonUtilService';
import { BreadcrumbItem, Breadcrumbs, Button, Typography } from '@lm-org/rds';
import { useAppNavigate } from '@/hooks/useAppNavigate';
import { useNavigationGuard } from '@/contexts/NavigationContext';
import { ActiveFieldInterface } from './common/InputNode';

const CreateTemplate = () => {
  const defaultDateFormat = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z";
  const matDialog = useMatDialog();
  const [formGroup, setFormGroup] = useState<any>([]);
  const [showProperties, setShowProperties] = useState('template-properties');
  const [properties, setProperties] = useState<Template>(new Template());
  const [propertiesData, setPropertiesData] = useState<any>({});
  const [activeFieldDetails, setActiveFieldDetails] = useState<any>(null);
  const [data, setData] = useState<any>(null);
  const [errors, setErrors] = useState<any>([]);
  const [isEdit, setIsEdit] = useState(false);
  const [isView, setIsView] = useState(false);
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
  const [breadcrumbItems, setBreadcrumbItems] = useState<BreadcrumbItem>({ label: 'Create Template' });

  const navigate = useAppNavigate();
  const location = useLocation();
  const idParam = useParams<{ id: string }>();
  const { navigateWithConfirmation, clearNavigationGuard, registerNavigationGuard, unregisterNavigationGuard } = useNavigationGuard();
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
  const refPermissions = useRef<any>(null);
  const userPermissions = useSelector((state: any) => state.commonService?.permissions);

  const propertiesUseRef = useRef<Template | null>(null);
  const justSavedRef = useRef<boolean>(false);
  const { isEqualObjects } = useCommonUtils();
  const [isNodeClick, setIsNodeClick] = useState<boolean>(false);
  const [isRegenerateTree, setIsRegenerateTree] = useState<boolean>(false);
  const [arrFieldExpand, setArrFieldExpand] = useState<{} | null>(null);

  const propertiesMap: any = {
    'Input File': 'inputFileLayout',
    'Response File': 'responseFileLayout',
    'File Properties': 'fileProperties',
    Header: 'headerFieldDefs',
    Footer: 'footerFieldDefs',
    Body: 'bodyFieldDefs',
  };

  const modelMap: any = {
    'Input File-Header': InputFieldDefs,
    'Input File-Body': InputBodyFieldDefs,
    'Input File-Footer': InputFieldDefs,
    'Response File-Header': ResponseFieldDefs,
    'Response File-Body': ResponseBodyFieldDefs,
    'Response File-Footer': ResponseFieldDefs,
  };
  const [isPanelExpanded, setIsPanelExpanded] = useState(true);

  useEffect(() => {
    const initializeComponent = async () => {
      const configData = await uiConfigService.getFormViewConfig('templates');
      setConfig(configData);
      setInvalidDateTypeFormat(configData?.invalidDateTypeFormat);

      const permCheck = await utilsService.checkPerms({
        FX_IntegrationTemplate: ['delete'],
      });
      setDeletePermission(permCheck);

      const schemas = await serviceInstance.getSchema();
      setRcxSchemas(schemas || {});

      const propertiesData = await getIntegrationTemplate();
      setPropertiesData(propertiesData);

      // Check if it's edit or view mode
      const pathNames = location.pathname.split('/');
      setIsEdit(pathNames.includes('edit'));
      setIsView(pathNames.includes('detail'));

      if (propertiesData && pathNames.includes('edit')) {
        propertiesData.status = 'Revision';
      }

      await getPartners();
      await getRequiredEnums();

      if (propertiesData && Object.keys(propertiesData).length > 1) {
        const clonedProperties = JSON.parse(JSON.stringify(propertiesData));
        setProperties(clonedProperties);
        //setIsRevision(clonedProperties.status === 'Revision');

        if (clonedProperties?.inputFileLayout?.bodyFieldDefs?.length) {
          const finalData = alignIndex(clonedProperties.inputFileLayout.bodyFieldDefs);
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
      } else {
        if (!propertiesUseRef.current) {
          propertiesUseRef.current = { ...properties };
        }
      }
      drawerService.setDrawerState(false);
    };

    initializeComponent();
  }, [location.pathname]);

  useEffect(() => {
    const deletePermCheck = async () => {
      const permCheck = await utilsService.checkPerms({
        FX_IntegrationTemplate: ['delete'],
      });
      setDeletePermission(permCheck);
    };
    if (!refPermissions.current && Object.keys(userPermissions).length > 0) {
      refPermissions.current = userPermissions;
      deletePermCheck();
    }
  }, [userPermissions]);

  const openDateTimeDialog = () => {
    matDialog.open({ component: DateFormatInfo });
  };

  // Function implementations
  const getIntegrationTemplate = async (editTemplateId = '') => {
    if (editTemplateId || templateId) {
      const query = JSON.stringify({ _id: editTemplateId || templateId });
      const populate = JSON.stringify({ path: 'updatedBy', select: 'login' });

      try {
        const templates: any = await templatesService.getTemplates({
          query,
          populate,
        });
        const resTemplates = (templates || [{}])[0];
        return getUpdatedProperties(resTemplates, true);
      } catch (err: any) {
        alertService.errorAlert((err && err?.response?.data?.message) || sharedConstants.defaultErrorMessage);
      }
    }
    return {};
  };

  const alignIndex = (fields: any) => {
    const arrFieldIndexMap: any = {},
      groupedFields: any = [];
    let index = -1;

    fields.forEach((field: any) => {
      if (field['arrField']) {
        const arrFieldIndex = arrFieldIndexMap[field['arrField'] + 'Index'];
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
      alertService.errorAlert((err && err?.response?.data?.message) || sharedConstants.defaultErrorMessage);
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

  const onMenuClick = (activeDetails: any, isExistingBodyRecord = false, isDeleteRecord = false, propertiesRef: Template | null = null) => {
    if (activeDetails.activeFileName === 'Response File' && activeDetails.nestedActiveSectionName) {
      activeDetails.nestedActiveSectionName = '';
      activeDetails.sequence = 1;
    }
    setActiveFieldDetails(activeDetails);
    if (isExistingBodyRecord) {
      setIsAdding(true);
      setTimeout(() => {
        setIsAdding(false);
      }, 10);
    }

    if (isDeleteRecord) {
      setIsDeleting(true);
    } else {
      setIsDeleting(false);
    }

    const selectProperties: any = getSelectedProperty(activeDetails);
    let value;
    if (activeDetails.activeFieldName === 'Add') {
      value = getNewFieldConf(activeDetails, activeDetails?.uniqueRowIndex, activeDetails?.sequence);
    } else {
      const par1 = activeDetails.activeFileName;
      const par2 = activeDetails?.activeSectionName;
      if (par2) {
        const key = propertiesMap[par1.toString()] + '.' + propertiesMap[par2.toString()];
        value = get(propertiesRef || properties, key);
        if (!key.includes('fileProperties')) {
          value = (isAdding ||  (Number(activeDetails?.uniqueRowIndex || '-1') < 0))? value[0] : (
            value.filter((e : any) => e.uniqueRowIndex === activeDetails?.uniqueRowIndex)?.[0]
          );
        }
      } else {
        value = properties;
      }
    }

    setShowProperties(selectProperties.toLowerCase().replaceAll(' ', '-'));
    if (value) {
      setData(JSON.parse(JSON.stringify(value || {})));
    }
  };

  const getSelectedProperty = (activeFieldDetails: any) => {
    return `${activeFieldDetails.activeFileName}${activeFieldDetails?.activeSectionName ? '-' + activeFieldDetails?.activeSectionName : ''}`;
  };

  const updateNodeData = (argActiveFieldDetails: any, isAdding: any, duplicated = false, dragged = false) => {
    const selectProperties = getSelectedProperty(argActiveFieldDetails);
    const keys = selectProperties.split('-');
    const isInput = keys[0].startsWith('Input');
    const component = keys[1];
    setIsAdding(isAdding);
    setTimeout(() => {
      setIsAdding(false);
    }, 10);

    setIsCopyRec(duplicated);
    setTimeout(() => {
      setIsCopyRec(false);
    }, 10);
    setIsDragRec(dragged);

    const propertiesToUpdate: any = JSON.parse(JSON.stringify(properties));
    let finalKey = propertiesToUpdate[(isInput ? 'input' : 'response') + 'FileLayout'][component.toLowerCase() + 'FieldDefs'];

    const par1 = argActiveFieldDetails.activeFileName;
    const par2 = argActiveFieldDetails?.activeSectionName;
    let key1: keyof Template = 'name';
    let key2 = '';
    if (par2) {
      key1 = propertiesMap[par1.toString()];
      key2 = propertiesMap[par2.toString()];
    }
    activeFieldDetails.uniqueRowIndex = argActiveFieldDetails.uniqueRowIndex;

    if (dragged) {
      if (argActiveFieldDetails?.prevIndex !== undefined && argActiveFieldDetails?.currIndex !== undefined) {        
        if (argActiveFieldDetails.prevIndex >= 0 && argActiveFieldDetails.prevIndex < finalKey.length && argActiveFieldDetails.currIndex >= 0 && argActiveFieldDetails.currIndex <= finalKey.length) {
          const elementToMove = { ...finalKey[argActiveFieldDetails.prevIndex] };
          const newArray = [...finalKey.slice(0, argActiveFieldDetails.prevIndex), ...finalKey.slice(argActiveFieldDetails.prevIndex + 1)];
          newArray.splice(argActiveFieldDetails.currIndex, 0, elementToMove);
          propertiesToUpdate[(isInput ? 'input' : 'response') + 'FileLayout'][component.toLowerCase() + 'FieldDefs'] = newArray;
          setProperties({ ...propertiesToUpdate });
          setActiveFieldDetails(argActiveFieldDetails);

          const movedItem = newArray[argActiveFieldDetails.currIndex];
          const arrayElement = movedItem?.arrField ? true : false;
          setData(JSON.parse(JSON.stringify(movedItem || {})));

            if (isInput && component.toLowerCase() === 'body') {
              handlers.regenerateTree(true);
              setTimeout(() => {
                if (templatePropertiesTreeSectionRef.current) {
                  templatePropertiesTreeSectionRef.current.generateTree(argActiveFieldDetails.uniqueRowIndex, arrayElement);
                }
              }, 0);
            }

            setTimeout(() => {
              onMenuClick?.(argActiveFieldDetails, true, false, propertiesToUpdate);
              setIsDragRec(false);
            }, 0);
        }
      }
      return ;
    }

    // Handle adding, removing, duplicating nodes
    if (!duplicated) {
      if (isAdding) {
        const value = Object.assign({}, new modelMap[selectProperties]());
        value.sequence = finalKey.length + 1;
        value.uniqueRowIndex = argActiveFieldDetails.uniqueRowIndex;
        value.uniqueId = argActiveFieldDetails.uniqueRowIndex;
        finalKey.push(value);
        setData(value);
      } else {
        if (argActiveFieldDetails.isDeletedElement) {
          if (par2) {
            if (properties && key1 && key2 && argActiveFieldDetails.uniqueRowIndex) {
              if (properties[key1] && properties[key1][key2]) {
                properties[key1][key2] = properties[key1][key2].filter((e: Template) => e.uniqueRowIndex !== argActiveFieldDetails.uniqueRowIndex);
              }
            }
            if (finalKey.length > 0 && properties[key1][key2].length > 0) {
              const valueToDisplay = properties[key1][key2][0];
              valueToDisplay.sequence = 1;
              setData(properties[key1][key2][0]);
            }
            setFormGroup((prev: any) => ({ ...prev, valid: true }));
          }
        }
      }
    } else {
      // Handle duplication
      const value = finalKey.filter((e: any)=>e.uniqueRowIndex === argActiveFieldDetails.copiedIndex)?.[0];
      if (value) {
        const updatedData = {...value};
        updatedData.uniqueRowIndex = argActiveFieldDetails.uniqueRowIndex;
        updatedData.uniqueId = argActiveFieldDetails.uniqueRowIndex;
        finalKey.push(updatedData);
        propertiesToUpdate[(isInput ? 'input' : 'response') + 'FileLayout'][component.toLowerCase() + 'FieldDefs'] = finalKey;
        activeFieldDetails.copiedIndex = argActiveFieldDetails.uniqueRowIndex;
        setActiveFieldDetails(activeFieldDetails);
        setData(updatedData);
      }
    }
    if (!argActiveFieldDetails.isDeletedElement) {
      setProperties(propertiesToUpdate);
    }
  };

  const getFormattedDate = (dateTime: any) => {
    if (dateTime) {
      return pipeService.pipes.dateTimeFormat(dateTime);
    }
    return '';
  };

  const handleIsModifiedChange = (isModifiedVal: boolean) => {
    //setIsModified(isModifiedVal);
  };

  // Helper function to extract only form-relevant fields (exclude metadata)
  const extractFormFields = (template: any) => {
    if (!template) return {};

    const { _id, updatedAt, updatedBy, createdAt, createdBy, __v, ...formFields } = template;

    // Deep clone to avoid mutating the original
    const cleaned = JSON.parse(JSON.stringify(formFields));

    // Normalize partner field - compare only the ID if it's an object
    if (cleaned.partner) {
      if (typeof cleaned.partner === 'object' && cleaned.partner._id) {
        cleaned.partner = cleaned.partner._id;
      } else if (typeof cleaned.partner === 'object' && !cleaned.partner._id) {
        // Invalid partner object, set to null
        cleaned.partner = null;
      }
    }

    return cleaned;
  };

  // Function to check if there are unsaved changes
  const hasUnsavedChanges = () => {
    // If we just saved, skip the check temporarily
    if (justSavedRef.current) {
      return false;
    }

    if (!propertiesUseRef.current || !properties) {
      return false;
    }

    try {
      const currentFormFields = extractFormFields(propertiesUseRef.current);
      const modifiedFormFields = extractFormFields(properties);

      // Remove empty fields from both
      const cleanedCurrent = utilsService.removeEmptyFields(currentFormFields);
      const cleanedModified = utilsService.removeEmptyFields(modifiedFormFields);

      // Deep clone both for comparison to avoid any reference issues
      const currentForComparison = JSON.parse(JSON.stringify(cleanedCurrent));
      const modifiedForComparison = JSON.parse(JSON.stringify(cleanedModified));

      // Compare the normalized objects
      const hasChanges = !isEqualObjects(modifiedForComparison, currentForComparison);

      return hasChanges;
    } catch (error) {
      // If there's an error in comparison, assume no changes to avoid blocking navigation
      console.error('Error checking unsaved changes:', error);
      return false;
    }
  };

  // Register navigation guard
  useEffect(() => {
    registerNavigationGuard('CreateTemplate', hasUnsavedChanges);

    return () => {
      unregisterNavigationGuard('CreateTemplate');
      clearNavigationGuard();
    };
  }, [registerNavigationGuard, unregisterNavigationGuard, clearNavigationGuard, properties]);

  // Update isModified state
  useEffect(() => {
    const hasChanges = hasUnsavedChanges();
    setIsModified(hasChanges);
  }, [properties]);

  // Update ref when properties changes after a save to keep them in sync
  useEffect(() => {
    if (justSavedRef.current && properties) {
      // Update the ref to match the current properties state
      propertiesUseRef.current = JSON.parse(JSON.stringify(properties));
      // Reset the flag after updating
      justSavedRef.current = false;
    }
  }, [properties]);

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

  const updateSequenceForProperties = (arrayList: any) => {
    if (arrayList && arrayList.length) {
      const parentListItems = arrayList.filter((item: any) => item.arrField);
      const arrayFields: string[] = [];
      let sequenceNumber = 0;

      arrayList.forEach((item: any, idx: any) => {
        if (item.arrField) {
          if (!arrayFields.includes(item.arrField)) {
            parentListItems.reduce((acc: any, parentItem: any) => {
              if (parentItem.arrField === item.arrField) {
                parentItem.sequence = ++sequenceNumber;
              }
              return acc;
            }, []);
            arrayFields.push(item.arrField);
          }
        } else {
          item.sequence = ++sequenceNumber;
        }
      });
    }
    return arrayList;
  };

  const getUpdatedProperties = (propertiesRef: any = null, isUpdateUniqIndex: boolean = false) => {
    if (propertiesRef) {
      const updatedProps = JSON.parse(JSON.stringify(propertiesRef));
      const filePropsKeys = ['header', 'body', 'footer'];
      const fieldDefsKeys = ['headerFieldDefs', 'bodyFieldDefs', 'footerFieldDefs'];
      const fileLayoutKeys = ['inputFileLayout', 'responseFileLayout'];

      fileLayoutKeys.forEach(layOutKey => {
        if(!isUpdateUniqIndex){
          filePropsKeys.forEach((fileProp, idx: number) => {
          if (!updatedProps?.[layOutKey]?.fileProperties?.[fileProp]) {
            delete updatedProps?.[layOutKey]?.[fieldDefsKeys[idx]];
          } else if (updatedProps?.[layOutKey]?.[fieldDefsKeys[idx]]) {
            const bodyProps = updateSequenceForProperties(updatedProps?.[layOutKey]?.[fieldDefsKeys[idx]]);
            updatedProps[layOutKey][fieldDefsKeys[idx]] = bodyProps.sort((a: any, b: any) => (Number(a.sequence) - Number(b.sequence)))
          }
        });
        }
        else {
          fieldDefsKeys.forEach((fieldProp) => {
              updatedProps?.[layOutKey]?.[fieldProp]?.forEach((fieldDefProp: any, idxFieldDef: number) =>{
                const timeStampVal = (new Date().getTime() + idxFieldDef) + '';
                fieldDefProp['uniqueRowIndex'] = timeStampVal;
              })
          });
        }
      });

      console.log('updatedProps', updatedProps);

      return updatedProps;
    }
    return propertiesRef;
  };

  const validate = async () => {
    closeErrorPanel();
    try {
      const updatedPropsWithSort = getUpdatedProperties(properties);
      setProperties(updatedPropsWithSort);
      await templatesService.postIntegrationTemplate({
        params: utilsService.filterTemplateData(updatedPropsWithSort),
        isEdit,
        appendQuery: true,
      });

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
      },
    });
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
        alertService.errorAlert(err?.response?.data?.message || sharedConstants.fileValidationFail);
      }
    }
  };

  const publish = () => {
    const updatedProperties = getUpdatedProperties({ ...properties, status: 'Published' });
    setProperties(updatedProperties);
    save(true);
  };

  const save = async (fromPublish?: boolean) => {
    closeErrorPanel();
    const updatedProperties = getUpdatedProperties({ ...properties });

    updatedProperties.status = fromPublish ? 'Published' : 'Revision';
    setProperties(updatedProperties);

    try {
      updatedProperties.partner = updatedProperties.partner?._id || updatedProperties.partner;

      const filteredData = utilsService.filterTemplateData(JSON.parse(JSON.stringify(updatedProperties)));

      let templateProperties: any = await templatesService.postIntegrationTemplate({
        params: filteredData,
        isEdit,
        appendQuery: false,
      });

      setTemplateId(templateProperties._id ?? '');

      const userDetails = await auth.getUser();
      if (userDetails.id === updatedProperties?.updatedBy?._id) {
        updatedProperties.updatedBy.login = userDetails.login;
        templateProperties = updatedProperties;
      } else {
        templateProperties = await getIntegrationTemplate(templateProperties._id ?? '');
        const updatedByChanged = updatedProperties.updatedBy?._id !== templateProperties.updatedBy?._id;
        updatedProperties.updatedBy = templateProperties.updatedBy;

        if (updatedByChanged) {
          setPropertiesData(templateProperties);
          setProperties({ ...templateProperties });
        }
      }

      alertService.successAlert(`Template successfully ${fromPublish ? 'published' : 'saved'}`);

      // Process templateProperties - normalize bodyFieldDefs
      if (templateProperties?.inputFileLayout?.bodyFieldDefs?.length) {
        templateProperties.inputFileLayout.bodyFieldDefs.forEach((bodyField: any) => {
          if (bodyField?.rcxFieldArrLen > 0) {
            bodyField.parentType = 'array';
          } else if (bodyField.parentType) {
            delete bodyField.parentType;
          }
        });
      }

      // Create a deep clone of the final templateProperties to use for both state and ref
      const finalTemplateProperties = JSON.parse(JSON.stringify(templateProperties));

      // Set flag to indicate we just saved (this will skip unsaved changes check temporarily)
      justSavedRef.current = true;

      // Update the reference with the exact same data we'll set in state
      // This ensures hasUnsavedChanges will compare against the saved state
      propertiesUseRef.current = JSON.parse(JSON.stringify(finalTemplateProperties));

      // Then update state - the useEffect will sync the ref when properties updates
      setProperties(finalTemplateProperties);
      setPropertiesData(finalTemplateProperties);

      setIsModified(false);

      if (fromPublish) {
        clearNavigationGuard();
        navigateWithConfirmation(
          '/templates/list',
          false,
          {},
          {
            state: { disableDeactivateGuard: true },
          }
        );
      } else {
        clearNavigationGuard();
        navigateWithConfirmation(
          `/templates/edit/${templateProperties._id}`,
          false,
          {},
          {
            state: {
              source: 'templates',
            },
          }
        );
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

    const depIntegrations: any = await integrationsService.getIntegrations({
      query,
    });
    const validStatuses = ['Paused', 'Publish Pending', 'Published'];
    const hasValidIntegrationStatus = depIntegrations.some((item: any) => validStatuses.includes(item.status));

    if (row.status === 'Published' && depIntegrations.length) {
      if (hasValidIntegrationStatus) {
        matDialog.open({
          component: ConfirmationDialog,
          data: {
            schema: 'Warning',
            content: `Unable to edit template <strong>${row.name}</strong>, as it is used in one or more integrations.`,
            confirmButton: 'Close',
            disableCancelButton: true,
          },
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
          },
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
      },
    });
  };

  const confirmationDeletion = async (row: any) => {
    try {
      await templatesService.deleteTemplates(row);
      alertService.successAlert('Template deleted successfully');
      setIsModified(false);
      navigateWithConfirmation('/templates/list', false);
    } catch (err: any) {
      alertService.errorAlert(err.response.data.message || 'Cannot delete template');
    }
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

      const par1 = activeFieldDetails.activeFileName ?? '';
      const par2 = activeFieldDetails?.activeSectionName ?? '';
      if (par1 && par2) {
        const key = propertiesMap[par1.toString()] + '.' + propertiesMap[par2.toString()];
        const propsClone1: Template = cloneDeep(properties);
        const value = get(propsClone1, key);
        if (value && Array.isArray(value)) {
          const fieldIndex = value?.findIndex((field: any) => field.uniqueRowIndex === updatedData.uniqueRowIndex);
          if (fieldIndex !== -1) {
            value[fieldIndex] = { ...updatedData };
          }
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
      const fieldIndex = propsClone.inputFileLayout.bodyFieldDefs.findIndex(field => field.uniqueRowIndex === data.uniqueRowIndex);

      if (fieldIndex !== -1) {
        propsClone.inputFileLayout.bodyFieldDefs[fieldIndex] = { ...data };
        setProperties(propsClone);
        if (data.arrField && data.parentType === 'array') {
          setArrFieldExpand({
            "item": data.arrField || '', "index": -1, "isLeafNode": false, "isNestedFieldSection": true, "children": []
          });
          setTimeout(() => {
            setArrFieldExpand(null);
          }, 10);
        }
      }
    }
  };

  const resetFixedLenth = () => {
    // Implementation of resetFixedLenth if needed
  };

  const updateFormGroup = (formGroupObj: any, key?: string) => {
    setFormGroup(formGroupObj);
    updateBreadCrumbItems();

    const rcxProcess: any = properties.rcxProcess;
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
          const formData = formGroupObj?.value ?? {};
          if(Number(activeFieldDetails.uniqueRowIndex || '-1') === -1){
            if(Number(formData.uniqueRowIndex || '-1') > -1){
              activeFieldDetails.uniqueRowIndex = formData.uniqueRowIndex;
            }
            else if(activeFieldDetails.currIndex > -1){
              activeFieldDetails.uniqueRowIndex = propsClone[splitKeys[0]][splitKeys[1]][activeFieldDetails.currIndex].uniqueRowIndex;
            }
          }
          const activeIndex = propsClone[splitKeys[0]][splitKeys[1]].findIndex((e: any) => e.uniqueRowIndex === activeFieldDetails.uniqueRowIndex);
          const activePropIndex = activeIndex > -1 ? activeIndex : 0;
          let findPropsData = propsClone[splitKeys[0]][splitKeys[1]][activePropIndex];
          const updatedData = { ...findPropsData,  ...formData};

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

          propsClone[splitKeys[0]][splitKeys[1]][activePropIndex] = updatedData;

          setProperties(propsClone);
        } else {
          const formData = formGroupObj?.value ?? {};

          const updatedData = {
            ...propsClone[splitKeys[0]][splitKeys[1]],
            ...formData,
          };

          propsClone[splitKeys[0]][splitKeys[1]] = updatedData;
          setProperties(propsClone);
        }
      } else {
        const formData = formGroupObj?.value ?? {};

        const updatedData = {
          ...propsClone[key],
          ...formData,
        };

        propsClone[key] = updatedData;
        setProperties(propsClone);
      }
    }
  };

  const markAsTouched = () => {
    Object.keys(formGroup?.controls || []).forEach(controlName => {
      formGroup.get(controlName).markAsTouched();
    });
  };

  const getNewFieldConf = (argActiveFieldDetails: any, uniqueRowIndex: string, sequence: number) => {
    const modelMapDtls = getSelectedProperty(argActiveFieldDetails);
    if (modelMapDtls === 'Input File-Body') {
      return {
        uniqueRowIndex: uniqueRowIndex ?? new Date().getTime() + '',
        fieldName: 'New Field',
        sequence: sequence ?? 1,
        fixedLength: 0,
        dataType: 'String',
        format: '',
        required: false,
        editable: false,
        autoFixable: false,
        uniqueKeyFlag: false,
        sysDate: false,
        uuid: false,
        fromFile: true,
        minLength: '',
        maxLength: '',
        rcxField: '',
      };
    } else if (modelMapDtls === 'Response File-Body') {
      return {
        uniqueRowIndex: uniqueRowIndex ?? new Date().getTime() + '',
        fieldName: 'New Field',
        sequence: sequence ?? 1,
        fixedLength: 0,
        dataType: 'String',
        format: '',
        transform: '',
        value: '',
      };
    }
  };

  const handleIsNodeClick = (isNodeClickVal: boolean) => {
    setIsNodeClick(isNodeClickVal);
    handlers.isNodeClicked = isNodeClickVal;
  };

  const regenerateTree = (isReGenerate = true) => {
    setIsRegenerateTree(isReGenerate);
    handlers.isRegenerateTree = isReGenerate;
  };

  const resetProperties = () => {
    const propsClone: any = cloneDeep(properties);
    setProperties(propsClone);
  };

  const updateBreadCrumbItems = () => {
    const templateName = properties.name || 'Create Template';
    breadcrumbItems.label = templateName;
    setBreadcrumbItems(breadcrumbItems);
  };

  const setInitialActiveFieldDetails = (argActiveFieldDetails: ActiveFieldInterface) => {
    // if (activeFieldDetails) {
      setActiveFieldDetails(argActiveFieldDetails);
    // }
  };

  // Handlers object
  const handlers = {
    openDialog: openDateTimeDialog,
    resetFormat: resetFormat,
    resetTransform: resetTransform,
    resetFixedLenth: resetFixedLenth,
    handleIsModifiedChange: handleIsModifiedChange,
    handleIsNodeClick: handleIsNodeClick,
    regenerateTree: regenerateTree,
    resetProperties: resetProperties,
    isNodeClicked: isNodeClick,
    isRegenerateTree: isRegenerateTree,
    setInitialActiveFieldDetails: setInitialActiveFieldDetails
  };

  return (
    <div className="create-template min-w-[880px]">
      {/* Updated header based on screenshot */}
      <header className="flex flex-col gap-4 lg:flex-row xl:flex-row lg:items-center xl:items-center lg:justify-between xl:justify-between lg:gap-0 xl:gap-0 lg:h-[72px] xl:h-[62px] px-6 py-6 bg-[--md-sys-color-surface-container-lowest] border-b border-gray-200 relative z-10 min-h-[5.3rem]">
        <div className="flex items-center gap-3">
          <IconButton
            onClick={() => navigateWithConfirmation('/templates/list', hasUnsavedChanges())}
            size="small"
            aria-label="Go back"
            sx={{ border: '1px solid #d1d5db', padding: '8px' }}
          >
            <ArrowLeft className="w-6 h-6 text-gray-600 stroke-[2.5]" />
          </IconButton>
          <div className="flex flex-col gap-1">
            <span className="text-sm text-gray-800 host-text-font-medium">Templates</span>
            <span className="host-headline-small text-gray-800" title={properties?.name || ''}>
              {properties?.name && properties.name.length > 30 ? properties.name.substring(0, 30) + '...' : (properties?.name || '')}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button leftIcon={<Upload className="w-5 h-5" />} className="min-w-[120px]" variant={'filled'} disabled={(!isView && !formGroup.valid) || !properties || !properties._id} onClick={testFile}>
            Test File
          </Button>
          {!isView && (
            <>
              <Button leftIcon={<CircleCheckBig className="w-5 h-5" />} variant={'filled'} disabled={!formGroup.valid} className="min-w-[100px]" onClick={validate}>
                Validate
              </Button>
              <Button leftIcon={<Save className="w-5 h-5" />} variant={'filled'} disabled={!formGroup.valid} className="min-w-[100px]" onClick={() => save()}>
                Save
              </Button>
              <Button leftIcon={<Upload className="w-5 h-5" />} variant={'filled'} color="secondary" disabled={!formGroup.valid} className="min-w-[100px]" onClick={publish}>
                Publish
              </Button>
            </>
          )}
          {isView && (
            <Button leftIcon={<Edit className="w-5 h-5" />} variant={'filled'} className="min-w-[100px]" disabled={!utilsService.checkPerms({ FX_IntegrationTemplate: ['update'] })} onClick={edit}>
              Edit
            </Button>
          )}
        </div>
      </header>

      {/* Main Content Container */}
      <div className="flex">
        {/* Main content area with transition for drawer */}
        <div className={`flex-1 transition-all duration-300`}>
          <div className="px-6 py-8">
            <div className="bg-[--md-sys-color-surface-container-lowest] border border-gray-200 rounded-[4px]">
              {/* Template Configuration Header */}
              <div className="pl-5 pr-4 py-4">
                <div className="flex items-center justify-between min-h-[3rem]">
                  <div className="flex flex-row items-center">
                    <Typography variant="title-medium" as="h4" className="typography-title-text host-text-font-semibold">
                      Template Configuration
                    </Typography>
                    <div className="flex items-center gap-2 ml-3">
                      <span className={`bg-[--md-sys-color-surface-container-lowest] inline-flex items-center px-1 py-2 rounded-md border ${isView ? 'border-[#12b76a] text-[#054F31]' : 'border-[#f79009] text-[#7a2e0e]'} text-xs font-medium `}>{properties.status}</span>
                      {!isView && <span className="inline-flex items-center px-1 py-2 rounded-md border border-[#f79009] text-[#7a2e0e] text-xs font-medium bg-[--md-sys-color-surface-container-lowest]">Edit Mode</span>}
                      {isView && <span className="inline-flex items-center px-1 py-2 rounded-md border border-[#12b76a] text-[#054F31] text-xs font-medium bg-[--md-sys-color-surface-container-lowest]">View Mode</span>}
                    </div>
                  </div>
                  {isEdit && (
                    <div className="text-right">
                      <div className="text-md">Last Updated By</div>
                      <div className="flex items-center mt-1">
                        <span className="text-sm text-gray-600">{properties?.updatedBy?.login}</span>
                        <span className="mx-1 text-gray-600">
                          <Clock4 className="h-4 w-4" />
                        </span>
                        <span className=" text-sm text-gray-500">{getFormattedDate(properties?.updatedAt)}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Main content area with template properties */}
              <div className="flex border-t border-gray-200" id="divTemplateTreeView">
                {/* Left sidebar for tree navigation */}
                <div className={`w-[365px] min-w-[365px] border-r border-gray-200 min-h-[500px]`}>
                  <TemplatePropertiesTreeSection
                    // ref={templatePropertiesTreeSectionRef}
                    onMenuClick={onMenuClick}
                    updateNodeData={updateNodeData}
                    properties={properties}
                    isView={isView}
                    isvalidForm={formGroup.valid}
                    handlers={handlers}
                    validateForm={markAsTouched}
                    toolTipData={config?.toolTip?.ellipsis}
                    arrFieldExpand = {arrFieldExpand}
                  />
                </div>
                <div className="w-full min-w-[300px] sm:min-w-[400px] py-6 px-10 bg-[--md-sys-color-surface-container-lowest]">
                  {showProperties === 'template-properties' && <TemplateProperties properties={properties} rcxSchemasData={rcxSchemas} partners={partners} enumData={enumData} handlers={handlers} onFormStatusChange={formGroup => updateFormGroup(formGroup)} />}
                  {/* All other property components remain the same */}
                  {/* Input File Properties */}
                  {showProperties === 'input-file-file-properties' && (
                    <InputFileProperties properties={properties} activeFieldDetails={activeFieldDetails} data={data} handlers={handlers} onFormStatusChange={formGroup => updateFormGroup(formGroup, 'inputFileLayout.fileProperties')} />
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
                      onFormStatusChange={formGroup => updateFormGroup(formGroup, 'inputFileLayout.headerFieldDefs')}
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
                      onFormStatusChange={formGroup => updateFormGroup(formGroup, 'inputFileLayout.bodyFieldDefs')}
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
                      onFormStatusChange={formGroup => updateFormGroup(formGroup, 'inputFileLayout.footerFieldDefs')}
                    />
                  )}
                  {showProperties === 'response-file-file-properties' && (
                    <ResponseFileProperties properties={properties} activeFieldDetails={activeFieldDetails} data={data} handlers={handlers} onFormStatusChange={formGroup => updateFormGroup(formGroup, 'responseFileLayout.fileProperties')} />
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
                      onFormStatusChange={formGroup => updateFormGroup(formGroup, 'responseFileLayout.headerFieldDefs')}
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
                      onFormStatusChange={formGroup => updateFormGroup(formGroup, 'responseFileLayout.bodyFieldDefs')}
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
                      onFormStatusChange={formGroup => updateFormGroup(formGroup, 'responseFileLayout.footerFieldDefs')}
                    />
                  )}
                </div>
              </div>

              {/* Delete button container */}
              {(isEdit || isView) && (
                <div className="p-6 border-t border-gray-200">
                  <DeleteButton disabled={!deletePermission} onClick={deleteTemplate}>
                    Delete Template
                  </DeleteButton>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Fixed Right Sidebar for Errors with Smooth Transitions */}
        {drawerOpen && (
          <div
            className={`top-[15%] right-0 h-[calc(100vh-52px)] ${drawerOpen ? (isPanelExpanded ? 'w-80' : 'w-20') : ''} bg-white border-l border-gray-200 shadow-lg z-40 transition-all duration-300 ease-in-out transform ${
              drawerOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
            }`}
          >
            <ErrorSidePanel drawer={drawerRef.current} errors={errors} onClose={onDrawerClosed} onPanelStateChange={e => setIsPanelExpanded(e)} />
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateTemplate;