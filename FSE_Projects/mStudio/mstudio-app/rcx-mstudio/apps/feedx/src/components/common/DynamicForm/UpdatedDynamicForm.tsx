import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import _ from 'lodash';
import { useDynamicPipe } from '@/services/dynamic-pipe/useDynamicPipe';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import { useAuth } from '@/services/auth/useAuth';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useCommonUtils } from '@/services/useCommonUtilService';
import { useForm, Controller, ControllerRenderProps } from 'react-hook-form';
import { Button, Radio, Select, Switch, TextField, Typography } from '@lm-org/rds';
import {
  FormField,
  DataField,
  DynamicFormProps,
} from '@/models/dynamic-form-fields';
import { Edit, Info, Plus, Upload } from 'lucide-react';
import { TbDeviceTabletSearch } from 'react-icons/tb';
import ConfirmationDialog from '../ConfirmationDialog/ConfirmationDialog';
import { useMatDialog } from '../MatDialog/MatDialogService';

const UpdatedDynamicForm: React.FC<DynamicFormProps> = ({
  title,
  config,
  data = {},
  requiredData = {},
  properties,
  handlers = {},
  isAddingNew,
  isDeleteRec,
  isCopyRec,
  isDragRec,
  isTransformModified = false,
  patchData = undefined,
  propertyKeyName = undefined,
  onFormStatusChange,
  onIsModifiedChanged,
}) => {
  const [dataFields, setDataFields] = useState<DataField[]>([]);
  const [configData, setConfigData] = useState<any>({});
  const [isView, setIsView] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [isModified, setIsModified] = useState(false);
  const [previousValues, setPreviousValues] = useState<{ [key: string]: any }>(
    {}
  );
  const [buttonTitle, setButtonTitle] = useState<string>('');
  const [iconType, setIconType] = useState<string>('');
  const [serverInfo, setServerInfo] = useState<any>({});
  const [commonProperties, setCommonProperties] = useState<any>({});
  const [searchValues, setSearchValues] = useState<{ [key: string]: string }>(
    {}
  );
  const [showValidationErrors, setShowValidationErrors] = useState<boolean>(
    !!handlers.isNodeClicked
  );
  const [dynamicTouchedFields, setDynamicTouchedFields] = useState<string[]>(
    handlers.defaultTochedFields ?? []
  );
  const [sequenceNo, setSequenceNo] = useState<string>('');
  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,
    trigger,
    formState: { errors, touchedFields, isDirty, isValid },
    watch,
    setError,
    clearErrors,
    unregister,
  } = useForm({
    mode: 'all', // Change from 'onBlur' to 'all' for immediate validation
    defaultValues: data || {},
    reValidateMode: 'onChange',
  });

  const formValues = watch();

  const dynamicPipe: any = useDynamicPipe();
  const uiConfig = useUiConfig();
  const utils = useUtils();
  const auth = useAuth();
  const location = useLocation();
  const matDialog = useMatDialog();
  const useRefVal = useRef<any>({});
  const formStatusRef = useRef<any>(false);
  const { isEqualObjects } = useCommonUtils();
  const dynamicKeyObjects: Record<string, any> = { data, properties };
  const [formRequiredData, setFormRequiredData] = useState<any>({});
  const prevRequiredDataRef = useRef<string>('');
  const dataUpdateWithSeqRef = useRef(null);

  useEffect(() => {
    const allFields = dataFields.flatMap(dataField =>
      dataField.fields.map(field => field.field)
    );
    allFields.forEach(fieldName => {
      unregister(fieldName);
    });
  }, [data, reset, clearErrors]);

  useEffect(() => {
    if(data && propertyKeyName){
      if (!isEqualObjects(data, dataUpdateWithSeqRef.current)) {
        const updateData = { ...data };
        const keys = propertyKeyName.split('.');
        const updatedProperties: any = JSON.parse(JSON.stringify(properties));
        const finalKey: any = updatedProperties[keys[0]][keys[1]];
        const updatedFinalKey = updateSequenceForProperties(finalKey);
        const selectedData = updatedFinalKey.find((item: any) => item.uniqueRowIndex === updateData.uniqueRowIndex);
        if(selectedData?.sequence){
          setSequenceNo(selectedData.sequence);
        }
      }
      dataUpdateWithSeqRef.current = { ...data };
    }
  }, [properties]);

  // Determine if we're in view or edit mode based on the URL
  useEffect(() => {
    const path = location.pathname;
    setIsView(path.includes('/detail/'));
    setIsEdit(path.includes('/edit/'));
  }, [location]);

  // Initialize the form

  const initForm = async () => {
    // Get server info
    const sinfo = await auth.getServerInfo();
    setServerInfo(sinfo);

    const props = await uiConfig.importCommonProperties();
    setCommonProperties(props);

    // Set config data
    if (config && config.data && config.data[title]) {
      setConfigData(config.data[title]);
      setDataFields(config.data[title].dataFields || []);
    }

    // Initialize form values from data
    if (data) {
      reset(data);
      setPreviousValues({ ...data });
    }

    // Run async initialization functions if provided
    const asyncFuncHandlers = config?.componentInitialization?.asyncFuncs;
    if (asyncFuncHandlers && handlers) {
      for (const func of asyncFuncHandlers) {
        if (typeof handlers[func] === 'function') {
          await handlers[func]();
        }
      }
    }
    updateButtonProperties();
  };

  useEffect(() => {
    if (!isEqualObjects(useRefVal.current, { config, title, data })) {
      initForm();
      useRefVal.current = { config, title, data };
    }
  }, [config, title, data, auth, uiConfig, reset]);

  useEffect(() => {
    if (isTransformModified) {
      initForm();
      useRefVal.current = { config, title, data };
      isTransformModified = false;
    }
  }, [isTransformModified]);

  useEffect(() => {
    // Serialize requiredData to detect actual changes (deep comparison)
    const requiredDataString = JSON.stringify(requiredData);
    
    // Only update if the actual content changed, not just the reference
    if (prevRequiredDataRef.current !== requiredDataString) {
      prevRequiredDataRef.current = requiredDataString;
      setFormRequiredData((prev: any) => ({ ...prev, ...requiredData }));
    }
  }, [requiredData]);

  const updateButtonProperties = () => {
    if (handlers?.buttonName) {
      const btnTitle = handlers.buttonName();
      setIconType(btnTitle === 'Add' ? 'plus' : isView ? 'edit' : 'edit-white');
      setButtonTitle(btnTitle);
    }
  };

  useEffect(() => {
    if (data) {
      setPreviousValues(prev => ({ ...prev, ...data }));
      reset(data);
      updateButtonProperties();
    }
  }, [data, reset]);

  // Notify parent component when form status changes
  useEffect(() => {
    if (!isDeleteRec && !isDragRec) {
      if (onFormStatusChange && !isAddingNew && !isCopyRec) {
        const formStatus = {
          value: { ...formValues },
          valid: isValid,
          errors: { ...errors },
        };

        if (
          !formStatusRef.current ||
          (formStatusRef.current &&
            !isEqualObjects(formStatusRef.current, formStatus))
        ) {
          formStatusRef.current = formStatus;
          onFormStatusChange(formStatus);
        }
      }
      if (isAddingNew || isCopyRec) {
        dynamicTouchedFields.splice(0, dynamicTouchedFields.length);
        setDynamicTouchedFields([]);
        setTimeout(() => {
          validateRequiredFields();
        }, 300);
      }
    }
  }, [
    formValues,
    errors,
    isValid,
    onFormStatusChange,
    isAddingNew,
    isDeleteRec,
    isCopyRec,
    isDragRec,
  ]);

  //Update data object with form values
  useEffect(() => {
    if (data && isDirty && !isAddingNew && !isCopyRec) {
      Object.keys(utils.removeEmptyFields({ ...formValues })).forEach(key => {
        data[key] = formValues[key];
      });
    }
  }, [formValues, data, utils, isDirty, isAddingNew, isCopyRec]);

  // Notify parent component when isModified changes
  useEffect(() => {
    if (onIsModifiedChanged) {
      onIsModifiedChanged(isDirty);
    }
    setIsModified(isDirty);
  }, [isDirty, onIsModifiedChanged]);

  useEffect(() => {
    if (handlers.isNodeClicked) {
      validateRequiredFields(true);
      setShowValidationErrors(false);
      handlers?.handleIsNodeClick(false);
      handlers.isNodeClicked = false;
    }
  }, [dataFields, trigger, handlers.isNodeClicked]);

  useEffect(() => {
    setDynamicTouchedFields(prev => [...prev, ...Object.keys(touchedFields)]);
  }, [touchedFields]);

  useEffect(() => {
    if (patchData) {
      patchData.forEach(rec=> setValue(rec['keyName'], rec['updateValue']));
      patchData = undefined;
    }
  }, [patchData, setValue]);

  const validateRequiredFields = (isNodeClick = false) => {
    // Don't validate required fields on initial load
    // Only validate fields that have been touched
    if (
      dataFields.length > 0 &&
      (Object.keys(dynamicTouchedFields).length > 0 || handlers.isNodeClicked)
    ) {
      // Trigger validation for all required fields
      const requiredFieldNames = dataFields.flatMap(dataField =>
        dataField.fields
          .filter(
            field =>
              field.required &&
              displayConditionBased(field) &&
              (dynamicTouchedFields.includes(field.field) ||
                handlers.isNodeClicked)
          )
          .map(field => field.field)
      );
      if (isNodeClick) {
        setDynamicTouchedFields(prev => [...prev, ...requiredFieldNames]);
      }
      if (requiredFieldNames.length > 0) {
        trigger(requiredFieldNames);
      }
    }
  };

  // Check if a field should be displayed based on conditions
  const displayConditionBased = (item: FormField): boolean => {
    if (isView && item.type === 'password') {
      return false;
    }
    if (item.dispCondField) {
      if (Array.isArray(item.dispCondField)) {
        return item.dispCondField.every(element => {
          const value = _.get(
            item.dispCondPar ? dynamicKeyObjects[item.dispCondPar] : data,
            element
          );
          return value === item.dispCondValue[element];
        });
      } else {
        const value = _.get(
          item.dispCondPar ? dynamicKeyObjects[item.dispCondPar] : data,
          item.dispCondField
        );
        if (item.dispCondValue && item.dispCondValue[item.dispCondField]?.in) {
          return item.dispCondValue[item.dispCondField].in.includes(value);
        }
        return value === item.dispCondValue;
      }
    }
    if (item.dispNotCondField) {
      const value = _.get(
        item.dispCondPar ? dynamicKeyObjects[item.dispCondPar] : data,
        item.dispNotCondField
      );
      if (!value) {
        return false;
      }
      return !(value === item.dispNotCondValue);
    }
    return true;
  };

  // Check if a field should be disabled based on conditions
  const disableConditionBased = (item: FormField): boolean => {
    if (item.disabled) {
      return true;
    }
    if (item.disabledOnEdit && isEdit) {
      return true;
    }
    if (item.disableCondField) {
      const value = _.get(
        item.disableCondPar ? dynamicKeyObjects[item.disableCondPar] : data,
        item.disableCondField
      );
      return !(value === item.disableCondValue);
    }
    if (item.disableBasedOn && data[item.disableBasedOn]) {
      return true;
    }
    return false;
  };

  // Check if a field should display an add button
  const displayAddButton = (item: FormField): boolean => {
    const value = _.get(data, item.displayCondField || '');
    if (item.showButton && item.displayCondValue?.includes(value)) {
      return true;
    }
    return false;
  };

  // Check if a field should display an asterisk (required)
  const shouldDisplayAsterisk = (item: FormField): boolean => {
    const parCond = _.get(
      item.disableCondPar ? dynamicKeyObjects[item.disableCondPar] : data,
      item.disableCondField || ''
    );
    if (item.required) {
      if (!item.disableCondField || (item.disableCondField && parCond)) {
        return true;
      }
    }
    return false;
  };

  // Check if a button should be shown based on conditions
  const showBasedOn = (fields?: string[]): boolean => {
    if (fields && fields.length) {
      for (const field of fields) {
        if (!data[field]) {
          return false;
        }
      }
    }
    return true;
  };

  // Handle field value changes
  const handleInputChange = (field: string, value: any, item?: FormField) => {
    setValue(field, value, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });

    // Call change handler if provided
    if (
      item?.changeHandler &&
      handlers &&
      typeof handlers[item.changeHandler] === 'function'
    ) {
      handlers[item.changeHandler]({ value: getValues() });
    }
  };

  // Handle selection changes for dropdowns
  const handleSelectionChange = (
    field: string,
    value: any,
    item: FormField
  ) => {
    handleInputChange(field, value, item);

    if (
      item.selectionChange &&
      handlers &&
      typeof handlers[item.selectionChange] === 'function'
    ) {
      handlers[item.selectionChange](
        { value: getValues() },
        item,
        value,
        'fromSelectionChange'
      );
    }
  };

  // Handle option selection
  const handleOptionChange = (option: any, item: FormField) => {
    if (!option) {
      if (
        handlers &&
        typeof handlers[item.toggle || ''] === 'function' &&
        isEdit
      ) {
        handlers[item.toggle || ''](item);
      }
      return;
    }

    if (item.handleSelectionChange) {
      const previousValue = previousValues[item.field];
      const currentValue = getValues(item.field);
      const selectedValue = option[item.selectValue || ''];

      if (currentValue === previousValue && item.selectionChange && handlers) {
        handlers[item.selectionChange](
          { value: getValues() },
          item,
          getValues(item.field),
          'fromHandleChange'
        );
      }
    }
  };

  // Handle button clicks
  const handleButtonClick = (item: FormField) => {
    if (!item.clickHandler || (isView && !item.showOnView)) {
      return;
    }

    if (handlers && typeof handlers[item.clickHandler] === 'function') {
      return handlers[item.clickHandler](data);
    }
  };

  // Handle file selection
  const handleFileSelection = (
    event: React.ChangeEvent<HTMLInputElement>,
    item: FormField
  ) => {
    if (handlers && typeof handlers[item.onFileSelected || ''] === 'function') {
      handlers[item.onFileSelected || ''](event, item.field);
    }
  };

  // Handle date/time changes
  const handleDateTimeChange = (value: Date | null, item: FormField) => {
    if (!value) return;

    const selectedDateTime = new Date(value);
    if (item.minDate) {
      const currentDate = new Date();
      if (
        selectedDateTime.getDate() === currentDate.getDate() &&
        selectedDateTime < currentDate
      ) {
        selectedDateTime.setHours(
          currentDate.getHours(),
          currentDate.getMinutes(),
          0,
          0
        );
      }
    }

    handleInputChange(item.field, selectedDateTime.toISOString(), item);
  };

  // Get minimum date for date pickers
  const getMinDate = (item: FormField): Date | null => {
    if (item.minDate) {
      const currDate = new Date().getTime();
      const scheduledDate = new Date(
        formValues.effectiveDate ?? currDate
      ).getTime();
      return isEdit && currDate > scheduledDate
        ? new Date(formValues.effectiveDate)
        : new Date();
    }
    return null;
  };

  // Get maximum date for date pickers
  const getMaxDate = (): Date => {
    const maxDate = new Date(2099, 11, 31);
    maxDate.setHours(11, 59, 0, 0);
    return maxDate;
  };

  // Get tooltip text for a field
  const getTooltipText = (item: FormField): string => {
    if (item.toolTip) {
      return item.toolTip;
    }
    if (item.dynamicToolTip) {
      return formValues[item.field] || '';
    }
    return '';
  };

  // Get field value for display
  const getFieldValue = (item: FormField): string => {
    if (item.pipe) {
      return dynamicPipe[item.pipe](data[item.field]);
    }
    if (item.selectLabel && requiredData[item.selectData || '']) {
      const value = requiredData[item.selectData || ''].find((x: any) => {
        const val = item.showLabel === true ? x.value : x._id;
        return data[item.field] === val;
      });
      return (value && value[item.selectLabel]) || data[item.field] || '-';
    }
    return data[item.field] || '-';
  };

  // Sort data for dropdowns
  const sortData = (item: FormField, data: any[]): any[] => {
    if (!data || !Array.isArray(data)) return [];
    if (item.selectData === 'valueOptions') return [...data].sort();
    return [...data].sort((a, b) => {
      if (!item.selectLabel) return 0;
      return (a[item.selectLabel] || '').localeCompare(
        b[item.selectLabel] || ''
      );
    });
  };

  // Filter data by context
  const filterDataByContext = (data: any[], item: FormField): any[] => {
    if (!data) return [];
    const context = item.context;
    const selectedDataType = formValues[context || ''];
    if (formValues.dataType === 'String' || formValues.dataType === 'Boolean') {
      return data.filter(
        (entry: any) => entry.context === selectedDataType || !entry.context
      );
    }
    if (item.selectData === 'TransformType') {
      return data.filter((entry: any) => entry.context === selectedDataType);
    }
    if (item.field === 'format' && formValues.transform !== 'DateTransform') {
      return data.filter((entry: any) => entry.context === 'RCX-Format');
    }
    if (
      item.field === 'transformExpr' &&
      item.selectData === 'DateFormatType'
    ) {
      return data
        .filter((entry: any) => entry.context === 'RCX-Format')
        .filter(
          (entry: any) =>
            !formValues.format || entry.value !== formValues.format
        );
    }
    return data;
  };

  // Handle search input change for select-search
  const handleSearchChange = (field: string, value: string) => {
    setSearchValues(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  // Render error message for a field
  const renderErrorMessage = (
    field: string,
    item: FormField,
    formatErrorMessage = false
  ) => {
    const error = errors[field];
    const isTouched =
      dynamicTouchedFields.includes(field) ||
      touchedFields[field] ||
      handlers.isNodeClicked ||
      formValues[field] === '';
    if (!error || !isTouched) return null;

    let message = '';
    if (error.type === 'required') {
      message = `Please ${
        ['select-search', 'select'].includes(item.type) ? 'select' : 'enter'
      } ${item.label.toLowerCase()}`;
    } else if (error.type === 'minLength') {
      message = `Entered value cannot be less than ${item.minLength} characters length.`;
    } else if (error.type === 'maxLength') {
      message = `Entered value cannot exceed ${item.maxLength} characters length.`;
    } else if (error.type === 'pattern') {
      message = `Please enter valid ${item.label.toLowerCase()}.`;
    } else if (error.type === 'email') {
      message = `Please enter valid ${item.label.toLowerCase()}.`;
    } else if (error.type === 'max') {
      message = `Entered value cannot exceed ${error.message}.`;
    } else {
      message = `Please enter valid ${item.label.toLowerCase()}.`;
    }

    if (formatErrorMessage) {
      return <p className="mt-1 text-sm text-red-600">{message}</p>;
    } else {
      return message;
    }
  };

  const showMessage = (item: any, isTouched: boolean) => {
    return (
      formValues[item] === '' ||
      dynamicTouchedFields.includes(item) ||
      isTouched ||
      handlers.isNodeClicked
    );
  };

  const updateRcxProcess = (
    item: FormField,
    newValue: string | string[],
    field: ControllerRenderProps<any, string>
  ) => {
    data[item.field] = newValue;

    field.onChange(newValue);
    if (
      item.selectionChange &&
      handlers &&
      typeof handlers[item.selectionChange] === 'function'
    ) {
      handlers[item.selectionChange](
        { value: getValues() },
        item,
        newValue,
        'fromSelectionChange'
      );

      if (item.selectionChange === 'resetFormat') {
        const formExistingValue = getValues();
        if (formExistingValue.transform) {
          const allFields = dataFields.flatMap(dataField =>
            dataField.fields
              .map(field => field.field)
              .filter(e => e === 'transformExprField' || e === 'transformExpr')
          );
          allFields.forEach(fieldName => {
            unregister(fieldName);
          });
          setValue('transform', '', {
            shouldValidate: true,
            shouldDirty: true,
            shouldTouch: true,
          });
        }
      }
    }
  };

  const selectionChange = (
    item: FormField,
    newValue: string | string[],
    field: ControllerRenderProps<any, string>
  ) => {
    if (data) {
      if (item.field === 'rcxProcess') {
        const previousValue = formValues[item.field];
        const bodyFields = data?.inputFileLayout?.bodyFieldDefs;
        const bodyFieldsLength = bodyFields && bodyFields.length;
        const firstBodyField = bodyFields ? bodyFields[0] : null;
        const isNewTemplate =
          !bodyFields ||
          (bodyFieldsLength === 1 &&
            !firstBodyField.rcxField &&
            firstBodyField.fieldName === 'New Field');

        if (previousValue !== newValue && !isNewTemplate) {
          matDialog.open({
            component: ConfirmationDialog,
            data: {
              schema: 'Change RCX Process',
              content: `Changing RCX Process will reset body field definitions. Are you sure you want to proceed?`,
              confirmButton: 'Yes',
              cancelButton: 'No',
              confirmation: () => updateRcxProcess(item, newValue, field),
              cancelAction: () => {
                setValue(item.field, previousValue, { shouldValidate: true });
                data[item.field] = previousValue;
              },
            },
          });
          return;
        } else if (isNewTemplate) {
          data[item.field] = newValue;
          updateRcxProcess(item, newValue, field);
          return;
        }
      } else if (item.field === 'transform') {
        setValue('transformExpr', '', {
          shouldValidate: true,
          shouldDirty: true,
          shouldTouch: true,
        });
        setValue('transformExprField', '', {
          shouldValidate: true,
          shouldDirty: true,
          shouldTouch: true,
        });

        if (data.transformExpr !== undefined) {
          data.transformExpr = '';
        }
        if (data.transformExprField !== undefined) {
          data.transformExprField = '';
        }
      }
    }

    updateRcxProcess(item, newValue, field);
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

  // Render form fields
  const renderFormFields = () => {
    const separateQuarterBoxDivs = (
      dataFields: FormField[],
      dfIndex: number,
      quarterBoxClass = ''
    ) => {
      return dataFields.map((item, itemIndex) => {
        if (!displayConditionBased(item) || item.hideInput) return null;
        const lengthOfItems = dataFields.filter(
          itemFilter =>
            !(!displayConditionBased(itemFilter) || itemFilter.hideInput)
        ).length;

        const isDisabled = isView || disableConditionBased(item);
        const fieldClass = item.class || `w-full`;
        const fieldValue = formValues[item.field];
        // const fieldClass = item.class || 'right-box';

        const getValidationRules = (item: FormField) => {
          const rules: any = {};

          if (
            item.required &&
            (!item.disableCondField ||
              (item.disableCondField &&
                _.get(
                  item.disableCondPar
                    ? dynamicKeyObjects[item.disableCondPar]
                    : data,
                  item.disableCondField || ''
                )))
          ) {
            rules.required = true;
          }

          if (item.minLength) {
            rules.minLength = item.minLength;
          }

          if (item.maxLength) {
            rules.maxLength = item.maxLength;
          }

          if (item.email) {
            rules.pattern = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/;
          }

          if (item.regExp) {
            rules.pattern = new RegExp(item.regExp);
          }

          if (item.configCheck && item.max && serverInfo[item.max] > 0) {
            rules.validate = (value: any) => {
              return (
                value <= serverInfo[item.max || -1] ||
                `Entered value cannot exceed ${serverInfo[item.max || -1]}.`
              );
            };
          }

          return rules;
        };

        return (
          <div
            key={`field-${dfIndex}-${itemIndex}`}
            className={`${quarterBoxClass + ' ' + fieldClass}`}
          >
            {/* Field Label */}
            {!item.hideLabel && (
              <div className="flex justify-between">
                {(['radio', 'switch'].includes(item.type) ||
                  item.labelicon) && (
                  <label className="block text-sm font-medium text-black mb-1">
                    {item.label}
                    {shouldDisplayAsterisk(item) && (
                      <span className="text-red-500 ml-0.5">*</span>
                    )}
                  </label>
                )}
                {item.labelicon && (
                  // <Button onClick={() => handleButtonClick(item)} title='Info' size='icon'><Info className='h-4 w-4' /></Button>
                  <button
                    className="pb-2"
                    onClick={() => handleButtonClick(item)}
                  >
                    <Info className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            {/* Input Fields based on type */}
            {(item.type === 'text' || item.type === 'password') && (
              <div className="relative">
                <Controller
                  name={item.field}
                  control={control}
                  rules={getValidationRules(item)}
                  render={({ field, fieldState }) => (
                    <TextField
                        type={item.type as 'text' | 'password'}
                        id={item.field}
                        label={item.labelicon ? '' : item.label}
                        required={shouldDisplayAsterisk(item)}
                        autoComplete="off"
                        placeholder={item.placeHolder || ''}
                        autoFocus={item.autofocus}
                        title={getTooltipText(item)}
                        onFocus={e => {
                          if (item.autofocus) {
                            setTimeout(() => {
                              (e?.target as HTMLInputElement)?.select?.();
                            }, 0);
                          }
                        }}
                        onClick={e =>
                          item.selectAllOnClick &&
                          (e?.target as HTMLInputElement)?.select?.()
                        }
                        errorMessage={`${
                          fieldState.error &&
                          showMessage(item.field, fieldState.isTouched)
                            ? renderErrorMessage(item.field, item)
                            : ''
                        }`}
                        error={
                          fieldState.error &&
                          showMessage(item.field, fieldState.isTouched)
                        }
                        {...field}
                        disabled={isDisabled}
                        value={field.value ?? ''}
                        onChange={e => {
                          field.onChange(e);
                          if (
                            item.changeHandler &&
                            handlers &&
                            typeof handlers[item.changeHandler] === 'function'
                          ) {
                            handlers[item.changeHandler]({
                              value: getValues(),
                            });
                          }
                        }}
                      />
                  )}
                />
              </div>
            )}

            {/* Textarea */}
            {item.type === 'textarea' && (
              <div className="relative">
                <Controller
                  name={item.field}
                  control={control}
                  rules={getValidationRules(item)}
                  render={({ field, fieldState }) => (
                    <>
                      <TextField
                        type="text"
                        label={item.labelicon ? '' : item.label}
                        required={shouldDisplayAsterisk(item)}
                        rows={3}
                        id={item.field}
                        placeholder={item.placeHolder || ''}
                        autoFocus={item.autofocus}
                        // className={`block w-full px-3 py-2 border ${fieldState.error ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
                        disabled={isDisabled}
                        errorMessage={`${
                          fieldState.error &&
                          showMessage(item.field, fieldState.isTouched)
                            ? renderErrorMessage(item.field, item)
                            : ''
                        }`}
                        error={
                          fieldState.error &&
                          showMessage(item.field, fieldState.isTouched)
                        }
                        {...field}
                        onChange={e => {
                          field.onChange(e);
                          if (
                            item.changeHandler &&
                            handlers &&
                            typeof handlers[item.changeHandler] === 'function'
                          ) {
                            handlers[item.changeHandler]({
                              value: getValues(),
                            });
                          }
                        }}
                      />
                      {/* {fieldState.error && showMessage(item.field, fieldState.isTouched) && (
                                                <p className="mt-1 text-sm text-red-600">
                                                    {fieldState.error.type === 'required'
                                                        ? `Please enter ${item.label.toLowerCase()}`
                                                        : fieldState.error.message || `Please enter valid ${item.label.toLowerCase()}.`
                                                    }
                                                </p>
                                            )} */}
                    </>
                  )}
                />
              </div>
            )}

            {/* Number input */}
            {item.type === 'number' && (
              <div className="relative">
                <Controller
                  name={item.field}
                  control={control}
                  rules={getValidationRules(item)}
                  render={({ field, fieldState }) => (
                    <>
                      <TextField
                        type="number"
                        label={item.labelicon ? '' : item.label}
                        required={shouldDisplayAsterisk(item)}
                        id={item.field}
                        placeholder={item.placeHolder || ''}
                        autoFocus={item.autofocus}
                        title={getTooltipText(item)}
                        disabled={isDisabled}
                        errorMessage={`${
                          fieldState.error &&
                          showMessage(item.field, fieldState.isTouched)
                            ? renderErrorMessage(item.field, item)
                            : ''
                        }`}
                        error={
                          fieldState.error &&
                          showMessage(item.field, fieldState.isTouched)
                        }
                        {...field}
                        value={field.value ?? ''}
                        onChange={e => {
                          const value = e.target.value;
                          if (item.regex) {
                            const regexPattern = new RegExp(item.regex);
                            if (!regexPattern.test(value)) {
                              return;
                            }
                          }
                          field.onChange(value === '' ? undefined : Number(value));
                          if (
                            item.changeHandler &&
                            handlers &&
                            typeof handlers[item.changeHandler] === 'function'
                          ) {
                            handlers[item.changeHandler]({
                              value: getValues(),
                            });
                          }
                        }}
                        onFocus={e => {
                          if (item.autofocus) {
                            setTimeout(() => {
                              (e?.target as HTMLInputElement)?.select?.();
                            }, 0);
                          }
                        }}
                      />
                      {/* {fieldState.error && showMessage(item.field, fieldState.isTouched) && (
                                                <p className="mt-1 text-sm text-red-600">
                                                    {fieldState.error.type === 'required'
                                                        ? `Please enter ${item.label.toLowerCase()}`
                                                        : fieldState.error.message || `Please enter valid ${item.label.toLowerCase()}.`
                                                    }
                                                </p>
                                            )} */}
                    </>
                  )}
                />
              </div>
            )}

            {/* Select dropdown */}
            {item.type === 'select' && (
              <div className="relative select-control">
                <Controller
                  name={item.field}
                  control={control}
                  rules={getValidationRules(item)}
                  render={({ field, fieldState }) => (
                    <div
                        className={`w-full ${
                          displayAddButton(item)
                            ? 'flex flex-col sm:flex-row sm:items-end gap-2'
                            : ''
                        }`}
                      >
                        <div
                          className={`${
                            displayAddButton(item) ? 'flex-1 min-w-0' : ''
                          }`}
                        >
                          <Select
                            id={item.field}
                            label={item.labelicon ? '' : item.label}
                            required={shouldDisplayAsterisk(item)}
                            options={sortData(
                              item,
                              filterDataByContext(
                                requiredData[item.selectData || ''] || [],
                                item
                              )
                            ).map(option => ({
                              value: item.selectValue
                                ? option[item.selectValue]
                                : option,
                              label: item.selectLabel
                                ? option[item.selectLabel]
                                : option,
                            }))}
                            disabled={isDisabled}
                            error={`${
                              fieldState.error &&
                              showMessage(item.field, fieldState.isTouched)
                                ? renderErrorMessage(item.field, item)
                                : ''
                            }`}
                            {...field}
                            onChange={e => {
                              // field.onChange(e);
                              // if (item.selectionChange && handlers && typeof handlers[item.selectionChange] === 'function') {
                              //     handlers[item.selectionChange]({ value: getValues() }, item, e, 'fromSelectionChange');
                              // }
                              selectionChange(item, e, field);
                            }}
                            onBlur={() =>{ field.onBlur() }}
                            placeholder=""
                          />
                        </div>
                        {displayAddButton(item) && (
                          <div className="flex sm:pb-1">
                            {
                              <Button
                                variant="filled"
                                leftIcon={
                                  buttonTitle === 'Add' ? (
                                    <Plus className="w-5 h-5"></Plus>
                                  ) : (
                                    <Edit className="w-5 h-5"></Edit>
                                  )
                                }
                                onClick={() => {
                                  handleButtonClick(item);
                                }}
                                disabled={
                                  !showBasedOn(item.showBasedOn) || isView
                                }
                              >
                                {buttonTitle}
                              </Button>
                            }
                          </div>
                        )}
                      </div>
                  )}
                />
              </div>
            )}

            {/* Select with search */}
            {item.type === 'select-search' && (
              <div className="relative select-control">
                <Controller
                  name={item.field}
                  control={control}
                  rules={getValidationRules(item)}
                  render={({ field, fieldState }) => (
                    <Select
                        id={item.field}
                        label={item.labelicon ? '' : item.label}
                        required={shouldDisplayAsterisk(item)}
                        options={sortData(
                          item,
                          formRequiredData[item.selectData || ''] || []
                        ).map((option: any) => ({
                          label: item.selectLabel
                            ? option[item.selectLabel]
                            : option,
                          value: item.selectValue
                            ? option[item.selectValue]
                            : option,
                        }))}
                        disabled={isDisabled}
                        error={`${
                          fieldState.error &&
                          showMessage(item.field, fieldState.isTouched)
                            ? renderErrorMessage(item.field, item)
                            : ''
                        }`}
                        searchable
                        {...field}
                        onChange={e => {
                          field.onChange(e);
                          if (
                            item.selectionChange &&
                            handlers &&
                            typeof handlers[item.selectionChange] === 'function'
                          ) {
                            // handlers[item.selectionChange]({ value: getValues() }, item, e.target.value, 'fromSelectionChange');
                            handlers[item.selectionChange](
                              { value: getValues() },
                              item,
                              e,
                              'fromSelectionChange'
                            );
                          }
                        }}
                        onBlur={() =>{ field.onBlur() }}
                        placeholder=""
                      />
                  )}
                />
              </div>
            )}

            {/* Radio buttons */}
            {item.type === 'radio' && (
              <div className="mt-2">
                <Controller
                  name={item.field}
                  control={control}
                  rules={{
                    validate: value => {
                      if (item.required && [null, undefined].includes(value)) {
                        return `Please select ${item.label.toLowerCase()}`;
                      }
                      return true;
                    },
                  }}
                  render={({ field, fieldState }) => (
                    <>
                      <div className="flex flex-col space-y-1">
                        {item.value &&
                          item.value.map(
                            (radioOption: any, radioIndex: number) => (
                              <div
                                key={`radio-${radioIndex}`}
                                className="flex items-center"
                              >
                                <Radio
                                  id={`${item.field}-${radioIndex}`}
                                  name={item.field}
                                  label={radioOption.key}
                                  value={radioOption.value}
                                  checked={field.value === radioOption.value}
                                  disabled={isDisabled}
                                  error={
                                    fieldState.error &&
                                    showMessage(
                                      item.field,
                                      fieldState.isTouched
                                    )
                                  }
                                  onChange={() => {
                                    field.onChange(radioOption.value);
                                    if (item.required && errors[item.field]) {
                                      clearErrors(item.field);
                                    }
                                    if (
                                      item.selectionChange &&
                                      handlers &&
                                      typeof handlers[item.selectionChange] ===
                                        'function'
                                    ) {
                                      handlers[item.selectionChange](
                                        { value: getValues() },
                                        item,
                                        radioOption.value,
                                        'fromSelectionChange'
                                      );
                                    }
                                  }}
                                />
                              </div>
                            )
                          )}
                      </div>
                      {/* {fieldState.error && showMessage(item.field, fieldState.isTouched) && (
                                                <p className="mt-1 text-sm text-red-600">
                                                    {fieldState.error.message}
                                                </p>
                                            )} */}
                    </>
                  )}
                />
              </div>
            )}

            {/* Button */}
            {item.type === 'button' && (
              <Button
                variant={!showBasedOn(item.showBasedOn) ? 'outlined' : 'filled'}
                disabled={!showBasedOn(item.showBasedOn)}
                onClick={() => handleButtonClick(item)}
              >
                {item.field}
              </Button>
            )}

            {/* Input with search icon */}
            {item.type === 'inputSearch' && (
              <div className="relative">
                <Controller
                  name={item.field}
                  control={control}
                  rules={getValidationRules(item)}
                  render={({ field, fieldState }) => (
                    <>
                      <TextField
                        type="text"
                        label={item.labelicon ? '' : item.label}
                        required={shouldDisplayAsterisk(item)}
                        autoComplete="off"
                        id={item.field}
                        name={item.field}
                        disabled={isDisabled}
                        value={fieldValue || ''}
                        error={
                          fieldState.error &&
                          showMessage(item.field, fieldState.isTouched)
                        }
                        errorMessage={`${
                          fieldState.error &&
                          showMessage(item.field, fieldState.isTouched)
                            ? fieldState.error.message
                            : ''
                        }`}
                        suffix={
                          <Button
                            size="icon"
                            aria-label="Search"
                            disabled={isDisabled}
                            onClick={() => handleButtonClick(item)}
                          >
                            <TbDeviceTabletSearch strokeWidth="2.35" />
                          </Button>
                        }
                      />
                      {/* {fieldState.error && showMessage(item.field, fieldState.isTouched) && (
                                                <p className="mt-1 text-sm text-red-600">
                                                    {fieldState.error.message}
                                                </p>
                                            )} */}
                    </>
                  )}
                />
              </div>
            )}

            {/* File upload */}
            {item.type === 'fileUpload' && (
              <div className="relative">
                <div className="flex">
                  <Controller
                    name={item.field}
                    control={control}
                    rules={{
                      validate: value => {
                        if (
                          item.required &&
                          [null, undefined].includes(value)
                        ) {
                          return `Please select ${item.label.toLowerCase()}`;
                        }
                        return true;
                      },
                    }}
                    render={({ field, fieldState }) => (
                      <>
                        <TextField
                          id={`${item.field}`}
                          type="text"
                          label={item.labelicon ? '' : item.label}
                          required={shouldDisplayAsterisk(item)}
                          autoComplete="off"
                          placeholder="Upload Key File"
                          value={fieldValue || ''}
                          suffix={
                            <label className="cursor-pointer inline-flex ">
                                <Upload />
                                <input
                                  type="file"
                                  className="hidden"
                                  onChange={e => handleFileSelection(e, item)}
                                />
                              </label>
                          }
                          // className={`block w-full px-3 py-2 border ${fieldError && touchedFields[item.field] ? 'border-red-500' : 'border-gray-300'} rounded-l-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
                        />
                        {fieldState.error &&
                          showMessage(item.field, fieldState.isTouched) && (
                            <p className="mt-1 text-sm text-red-600">
                              {fieldState.error.message}
                            </p>
                          )}
                      </>
                    )}
                  />
                </div>
              </div>
            )}

            {/* Switch/Toggle */}
            {item.type === 'switch' && (
              <div className="flex items-center space-x-3">
                {item.icon && (
                  <svg
                    className="h-5 w-5 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d={item.icon}
                    />
                  </svg>
                )}
                <span className="mr-3">{item.label}</span>
                <Controller
                  name={item.field}
                  control={control}
                  rules={{
                    validate: value => {
                      if (item.required && [null, undefined].includes(value)) {
                        return `Please select ${item.label.toLowerCase()}`;
                      }
                      return true;
                    },
                  }}
                  render={({ field, fieldState }) => (
                    <>
                      <Switch
                        id={item.field}
                        label=""
                        checked={!!fieldValue}
                        disabled={isDisabled}
                        onChange={() =>
                          handleInputChange(item.field, !fieldValue, item)
                        }
                      />

                      {fieldState.error &&
                        showMessage(item.field, fieldState.isTouched) && (
                          <p className="mt-1 text-sm text-red-600">
                            {fieldState.error.message}
                          </p>
                        )}
                    </>
                  )}
                />
              </div>
            )}

            {/* DateTime picker */}
            {item.type === 'dateTime' && (
              <div className="relative">
                <Controller
                  name={item.field}
                  control={control}
                  rules={getValidationRules(item)}
                  render={({ field, fieldState }) => (
                    <>
                      <DatePicker
                        selected={field.value ? new Date(field.value) : null}
                        onChange={(date: Date | null) => {
                          if (!date) return;
                          const selectedDateTime = new Date(date);
                          if (item.minDate) {
                            const currentDate = new Date();
                            if (
                              selectedDateTime.getDate() ===
                                currentDate.getDate() &&
                              selectedDateTime < currentDate
                            ) {
                              selectedDateTime.setHours(
                                currentDate.getHours(),
                                currentDate.getMinutes(),
                                0,
                                0
                              );
                            }
                          }
                          field.onChange(selectedDateTime.toISOString());
                          if (
                            item.changeHandler &&
                            handlers &&
                            typeof handlers[item.changeHandler] === 'function'
                          ) {
                            handlers[item.changeHandler]({
                              value: getValues(),
                            });
                          }
                        }}
                        showTimeSelect
                        timeFormat="HH:mm"
                        timeIntervals={15}
                        dateFormat="MMMM d, yyyy h:mm aa"
                        minDate={getMinDate(item) || new Date()}
                        maxDate={getMaxDate()}
                        disabled={isDisabled}
                        // className={`block w-full px-3 py-2 border ${fieldState.error ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
                      />
                      {fieldState.error &&
                        showMessage(item.field, fieldState.isTouched) && (
                          <p className="mt-1 text-sm text-red-600">
                            {fieldState.error.type === 'required'
                              ? `Please select ${item.label.toLowerCase()}`
                              : fieldState.error.message ||
                                `Please select valid ${item.label.toLowerCase()}.`}
                          </p>
                        )}
                    </>
                  )}
                />
              </div>
            )}

            {/* Display-only field when in view mode */}
            {/* {isView && item.type !== 'button' && (
                            <div className="mt-1 text-sm text-gray-900">
                                {getFieldValue(item)}
                            </div>
                        )} */}
          </div>
        );
      });
    };

    return dataFields.map((dataField, dfIndex) => {
      const dataFieldsWithQuarterBoxes = dataField.fields.filter(e =>
        e.class?.includes('quarter-width-box')
      );
      const dataFieldsWithOutQuarterBoxes = dataField.fields.filter(
        e => !e.class?.includes('quarter-width-box')
      );
      const dataFieldsWithSameRow = dataField.fields.filter(e =>
        e.class?.includes('same-row-fields')
      );
      const colsWidth =
        dataFieldsWithQuarterBoxes.length === 0 &&
        [
          dataFieldsWithOutQuarterBoxes.length,
          dataFieldsWithSameRow.length,
        ].includes(3)
          ? 3
          : 2;
      return (
        <div key={`datafield-${dfIndex}`} className="flex mb-6">
          <div className="w-full">
            <div
              className={`grid sm:grid-cols-1 md:grid-cols-${colsWidth} lg:grid-cols-${colsWidth} xl:grid-cols-${colsWidth} gap-10`}
            >
              {dataFieldsWithQuarterBoxes.length > 0 && (
                <div className="flex gap-2">
                  {' '}
                  {separateQuarterBoxDivs(
                    dataFieldsWithQuarterBoxes,
                    dfIndex,
                    'flex-1'
                  )}{' '}
                </div>
              )}
              {dataFieldsWithOutQuarterBoxes.length > 0 &&
                separateQuarterBoxDivs(dataFieldsWithOutQuarterBoxes, dfIndex)}
            </div>
          </div>
        </div>
      );
    });
  };

  return (
    <div>
      {(configData.breadCrum || sequenceNo) && (
        <div className="pb-[10px] border-b border-[#EAECF0]">
          {configData.breadCrum && (
            <Typography variant="title-medium" as="h4" className="host-medium-title">{configData.breadCrum} {data.fieldName}</Typography>
          )}
          {sequenceNo && (
            <Typography variant="body-small" as="p" className="body-small-text-color">Sequence {sequenceNo}</Typography>
          )}
        </div>
      )}
      {/* Form content */}
      <div className="py-6 sm:py-6 dynamic-form-new" id={'dynamic-form-new'}>
        <form className="space-y-6" onSubmit={handleSubmit(() => {})}>
          {renderFormFields()}
        </form>
      </div>
    </div>
  );
};

export default UpdatedDynamicForm;
