import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import _ from 'lodash';
import { useDynamicPipe } from '@/services/dynamic-pipe/useDynamicPipe';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import { useAuth } from '@/services/auth/useAuth';

import { useCommonUtils } from '@/services/useCommonUtilService';
import { Button, DateTimePicker, Radio, Select, Switch, TextField, Typography } from '@lm-org/rds';
import Icon from '@mui/material/Icon';
import {
  FormField,
  DataField,
  DynamicFormProps,
} from '@/models/dynamic-form-fields';
import { Calendar, Info, Search, Upload } from 'lucide-react';
import { Tooltip } from '@mui/material';

const DynamicForm: React.FC<DynamicFormProps> = ({
  title,
  config,
  data = {},
  requiredData = {},
  properties,
  handlers = {},
  activeFieldDetails,
  onFormStatusChange,
  onIsModifiedChanged,
  onConnectionTypeChange,
}) => {
  const [dataFields, setDataFields] = useState<DataField[]>([]);
  const [configData, setConfigData] = useState<any>({});
  const [isView, setIsView] = useState(false);
  const [touchedFields, setTouchedFields] = useState<{
    [key: string]: boolean;
  }>({});
  const [isEdit, setIsEdit] = useState(false);
  const [formValues, setFormValues] = useState<any>({});
  const [formErrors, setFormErrors] = useState<any>({});
  const [isModified, setIsModified] = useState(false);
  const [previousValues, setPreviousValues] = useState<{ [key: string]: any }>(
    {}
  );
  const [buttonTitle, setButtonTitle] = useState<string>('');
  const [iconType, setIconType] = useState<string>('');
  const [serverInfo, setServerInfo] = useState<any>(
    requiredData.MAX_CONTROL_RATE
      ? { MAX_CONTROL_RATE: requiredData.MAX_CONTROL_RATE }
      : {}
  );

  const serverInfoRef = useRef<any>(
    requiredData.MAX_CONTROL_RATE
      ? { MAX_CONTROL_RATE: requiredData.MAX_CONTROL_RATE }
      : {}
  );
  const [commonProperties, setCommonProperties] = useState<any>({});
  const [searchValues, setSearchValues] = useState<{ [key: string]: string }>(
    {}
  );

  const dynamicPipe: any = useDynamicPipe();
  const uiConfig = useUiConfig();
  const utils = useUtils();
  const auth = useAuth();
  const location = useLocation();
  const useRefVal = useRef<any>({});
  const dynamicKeyObjects: Record<string, any> = { data, properties };
  const { isEqualObjects } = useCommonUtils();

  const formStatusRef = useRef<any>({
    initialValidationDone: false,
    lastFormStatus: null,
  });

  // Determine if we're in view or edit mode based on the URL
  useEffect(() => {
    const path = location.pathname;
    setIsView(path.includes('/detail/'));
    setIsEdit(path.includes('/edit/'));
  }, [location]);

  // Initialize the form
  useEffect(() => {
    const initForm = async () => {
      try {
        // Check if MAX_CONTROL_RATE is already provided in requiredData
        if (requiredData && requiredData.MAX_CONTROL_RATE) {
          // If MAX_CONTROL_RATE is provided in requiredData, use it directly
          const maxControlRate = requiredData.MAX_CONTROL_RATE;
          console.log(
            'Using MAX_CONTROL_RATE from requiredData:',
            maxControlRate
          );

          setServerInfo((prev: any) => ({
            ...prev,
            MAX_CONTROL_RATE: maxControlRate,
          }));

          serverInfoRef.current = {
            ...serverInfoRef.current,
            MAX_CONTROL_RATE: maxControlRate,
          };
        } else {
          // Otherwise fetch from server
          try {
            const sinfo = await auth.getServerInfo();

            if (sinfo) {
              setServerInfo(sinfo);
              serverInfoRef.current = sinfo;
            }
          } catch (error) {
            console.error('Error fetching server info:', error);
            // Set default MAX_CONTROL_RATE if server info fetch fails
            setServerInfo((prev: any) => ({
              ...prev,
              MAX_CONTROL_RATE: 5,
            }));
            serverInfoRef.current.MAX_CONTROL_RATE = 5;
          }
        }

        // Get common properties
        const props = await uiConfig.importCommonProperties();
        setCommonProperties(props);

        // Set config data
        if (config && config.data && config.data[title]) {
          setConfigData(config.data[title]);
          setDataFields(config.data[title].dataFields || []);
        }

        // Initialize form values from data
        if (data) {
          setFormValues({ ...data });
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

        setTimeout(() => validateAllFields(), 0);
      } catch (error) {
        console.error('Error initializing DynamicForm:', error);
      }
    };

    if (!isEqualObjects(useRefVal.current, { config, title, data })) {
      initForm();
      useRefVal.current = { config, title, data };
    }
  }, [config, title, data, auth, uiConfig, requiredData]);

  // Update button properties
  const updateButtonProperties = () => {
    if (handlers?.buttonName) {
      const btnTitle = handlers.buttonName();
      setIconType(btnTitle === 'Add' ? 'plus' : isView ? 'edit' : 'edit-white');
      setButtonTitle(btnTitle);
    }
  };

  // Update form when data changes
  useEffect(() => {
    if (data) {
        
      setPreviousValues(prev => ({ ...prev, ...data }));
      setFormValues(data);
      updateButtonProperties();
    }
  }, [data, title]);

  // Function to mark all fields as touched
  const markAllFieldsAsTouched = useCallback(() => {
    const allFields: { [key: string]: boolean } = {};
    dataFields.forEach(dataField => {
      dataField.fields.forEach((item: FormField) => {
        allFields[item.field] = true;
      });
    });
    setTouchedFields(allFields);
  }, [dataFields]);

  // Notify parent component when form status changes
  useEffect(() => {
    if (!onFormStatusChange) return;

    // Use a ref to track the last form status sent
    if (!formStatusRef.current) {
      formStatusRef.current = {};
    }

    // Prepare current form status
    const formStatus = {
      value: formValues,
      valid: Object.keys(formErrors).length === 0,
      errors: formErrors,
      markAllAsTouched: markAllFieldsAsTouched,
    };

    validateAllFields();

    // Call onFormStatusChange once with the initial form status
    if (!formStatusRef.current.initialStatusSent) {
      formStatusRef.current.initialStatusSent = true;
      formStatusRef.current.lastFormStatus = { ...formStatus, markAllAsTouched: undefined };
      onFormStatusChange(formStatus);
      return;
    }

    // For subsequent changes, set up a debounced call
    if (formStatusRef.current.timeoutId) {
      clearTimeout(formStatusRef.current.timeoutId);
    }

    formStatusRef.current.timeoutId = setTimeout(() => {
      // Only update if the form status has actually changed (excluding the function)
      const currentStatusForComparison = { value: formStatus.value, valid: formStatus.valid, errors: formStatus.errors };
      const lastStatusForComparison = formStatusRef.current.lastFormStatus;
      
      if (
        JSON.stringify(lastStatusForComparison) !==
        JSON.stringify(currentStatusForComparison)
      ) {
        formStatusRef.current.lastFormStatus = currentStatusForComparison;
        onFormStatusChange(formStatus);
      }
    }, 0); // 100ms debounce

    return () => {
      if (formStatusRef.current?.timeoutId) {
        clearTimeout(formStatusRef.current.timeoutId);
      }
    };
  }, [formValues, formErrors, onFormStatusChange, markAllFieldsAsTouched]);

  useEffect(() => {
    if (dataFields.length > 0 && Object.keys(formValues).length > 0) {
      // Only run validation when the component mounts or when dependencies change
      // and only if we haven't done initial validation yet
      if (!formStatusRef.current.initialValidationDone) {
        validateAllFields();
        formStatusRef.current.initialValidationDone = true;
      }
    }
  }, [dataFields.length]);

  // Notify parent component when isModified changes
  useEffect(() => {
    if (onIsModifiedChanged) {
      onIsModifiedChanged(isModified);
    }
  }, [isModified, onIsModifiedChanged]);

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
    setFormValues((prev: any) => {
      const newValues = { ...prev, [field]: value };

      // Update data object
      if (data) {
        Object.keys(utils.removeEmptyFields({ ...newValues })).forEach(key => {
          data[key] = newValues[key];
        });
      }

      return newValues;
    });

    setTouchedFields(prev => ({
      ...prev,
      [field]: true,
    }));

    setIsModified(true);

    // Call change handler if provided
    if (
      item?.changeHandler &&
      handlers &&
      typeof handlers[item.changeHandler] === 'function'
    ) {
      handlers[item.changeHandler]({ value: formValues });
    }

    // Validate the field
    validateField(field, value, item);
  };

  const handleMultiSelectChange = (selectedValues: any[], item: FormField) => {
    // Set the form value
    handleInputChange(item.field, selectedValues, item);
    
    // Process the selected values to extract IDs if they are objects
    const processedValues = selectedValues.map(value => {
      if (value && typeof value === 'object' && value.id) {
        return value.id;
      }
     return value;
    });
    
    // Set the processed values to the data object
    if (data) {
      data[item.field] = processedValues;
      
      // Only store full objects for fields other than integrations
      if (item.field !== 'integrations') {
        data[`${item.field}_objects`] = selectedValues;
      }
    }
    
    // Call the selection change handler if provided
    if (
      item.selectionChange &&
      handlers &&
      typeof handlers[item.selectionChange] === 'function'
    ) {
      handlers[item.selectionChange](
        { value: formValues },
        item,
        processedValues,
        'fromMultiSelect'
      );
    }
    
    setTouchedFields(prev => ({
     ...prev,
      [item.field]: true,
    }));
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
        { value: formValues },
        item,
        value,
        'fromSelectionChange'
      );
    }

    setTouchedFields(prev => ({
      ...prev,
      [field]: true,
    }));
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
      const currentValue = formValues[item.field];
      const selectedValue = option[item.selectValue || ''];

      if (currentValue === previousValue && item.selectionChange && handlers) {
        handlers[item.selectionChange](
          { value: formValues },
          item,
          formValues[item.field],
          'fromHandleChange'
        );
      }
    }

    setTouchedFields(prev => ({
      ...prev,
      [option]: true,
    }));
  };

  // Handle button clicks
  const handleButtonClick = (item: FormField, event?: React.MouseEvent) => {
    if (!item.clickHandler || (isView && !item.showOnView)) {
      return;
    }

    if (handlers && typeof handlers[item.clickHandler] === 'function') {
      if (event) {
        event?.preventDefault();
        event?.stopPropagation();
      }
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

  const validateField = (
    field: string,
    value: any,
    item?: FormField
  ): boolean => {
    const errors: any = { ...formErrors };
    let isValid = true;

    // Required validation
    if (
      item?.required &&
      (value === undefined || value === null || value === '')
    ) {
      errors[field] = { required: true };
      isValid = false;
    } else if (
      item?.minLength &&
      typeof value === 'string' &&
      value.length < item.minLength
    ) {
      errors[field] = { minlength: { requiredLength: item.minLength } };
      isValid = false;
    } else if (
      item?.maxLength &&
      typeof value === 'string' &&
      value.length > item.maxLength
    ) {
      errors[field] = { maxlength: { requiredLength: item.maxLength } };
      isValid = false;
    } else if (
      item?.email &&
      typeof value === 'string' &&
      !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/.test(value)
    ) {
      errors[field] = { email: true };
      isValid = false;
    } else if (
      item?.regExp &&
      typeof value === 'string' &&
      !new RegExp(item.regExp).test(value)
    ) {
      errors[field] = { pattern: true };
      isValid = false;
    } else if (item?.configCheck && item.max) {
      // Use serverInfoRef for more consistent access
      const maxValue =
        serverInfoRef.current[item.max] || requiredData.MAX_CONTROL_RATE || 5;
      if (maxValue > 0 && value > maxValue) {
        errors[field] = { max: { max: maxValue } };
        isValid = false;
      }
    } else {
      delete errors[field];
    }

    setFormErrors(errors);
    return isValid;
  };

  // Update validateAllFields to use serverInfoRef
  const validateAllFields = () => {
    // Start with a fresh errors object
    const newErrors: any = {};

    // Flatten all fields from dataFields
    const allFields = dataFields.flatMap(dataField => dataField.fields);

    // Check each field for validation
    allFields.forEach(item => {
      // Skip fields that aren't required or are conditionally hidden
      if (
        !item.required ||
        !displayConditionBased(item) ||
        item.hideInput ||
        (item.disableCondValue && (item.disableCondField && !data?.[item.disableCondField]))
      )
        return;

      const value = formValues[item.field];

      // If field is required and empty
      if (value === undefined || value === null || value === '') {
        newErrors[item.field] = { required: true };
      } else if (
        item.minLength &&
        typeof value === 'string' &&
        value.length < item.minLength
      ) {
        newErrors[item.field] = {
          minlength: { requiredLength: item.minLength },
        };
      } else if (
        item.maxLength &&
        typeof value === 'string' &&
        value.length > item.maxLength
      ) {
        newErrors[item.field] = {
          maxlength: { requiredLength: item.maxLength },
        };
      } else if (
        item.email &&
        typeof value === 'string' &&
        !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/.test(value)
      ) {
        newErrors[item.field] = { email: true };
      } else if (
        item.regExp &&
        typeof value === 'string' &&
        !new RegExp(item.regExp).test(value)
      ) {
        newErrors[item.field] = { pattern: true };
      } else if (item.configCheck && item.max) {
        // Use serverInfoRef for more consistent access
        const maxValue =
          serverInfoRef.current[item.max] || requiredData.MAX_CONTROL_RATE || 5;
        if (maxValue > 0 && value > maxValue) {
          newErrors[item.field] = { max: { max: maxValue } };
        }
      }
    });

    // Only update state if errors have actually changed
    if (!isEqualObjects(formErrors, newErrors)) {
      setFormErrors(newErrors);
    }

    // Return true if no errors, false otherwise
    return Object.keys(newErrors).length === 0;
  };

  // Handle search input change for select-search
  const handleSearchChange = (field: string, value: string) => {
    setSearchValues(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  // Render error message for a field
  const renderErrorMessage = (field: string, item: FormField) => {
    const error = formErrors[field];
    const isTouched = touchedFields[field];

    // Only show errors if the field has been touched
    if (!error || !isTouched) return null;

    let message = '';
    if (error.required) {
      message = `Please ${item.type.includes('select') || item.type.includes('date') ? 'select' : 'enter'} ${item.label.toLowerCase()}`;
    } else if (error.minlength) {
      message = `Entered value cannot be less than ${error.minlength.requiredLength} characters length.`;
    } else if (error.maxlength) {
      message = `Entered value cannot exceed ${error.maxlength.requiredLength} characters length.`;
    } else if (error.email) {
      message = `Please enter valid ${item.label.toLowerCase()}.`;
    } else if (error.pattern) {
      message = `Please enter valid ${item.label.toLowerCase()}.`;
    } else if (error.max) {
      message = `Entered value cannot exceed ${error.max.max}.`;
    } else {
      message = `Please enter valid ${item.label.toLowerCase()}.`;
    }
    // Match the error style shown in the image
    return message;
  };

  // Render form fields
  const renderFormFields = () => {
    return dataFields.map((dataField, dfIndex) => {
      // Filter visible fields first
      const visibleFields = dataField.fields.filter(
        item => displayConditionBased(item) && !item.hideInput
      );

      // Don't render the outer div if there are no visible fields
      if (visibleFields.length === 0) return null;

      return (
        <div key={`datafield-${dfIndex}`} className="flex mb-6">
          <div className="-mx-2 w-full">
            <div
              className={`grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-x-4 gap-y-6 px-2`}
            >
              {dataField.fields.map((item, itemIndex) => {
                if (!displayConditionBased(item) || item.hideInput) return null;
              const isDisabled = isView || disableConditionBased(item);
              const fieldValue = formValues[item.field];
              const fieldError = formErrors[item.field];

              return (
                <div
                  key={`field-${dfIndex}-${itemIndex}`}
                  className={`w-full px-2 ${item.class}`}
                >
                  {/* Field Label */}
                  {!item.hideLabel && (
                    <div className="mb-1 flex items-center">
                      {(['radio', 'switch'].includes(item.type) ||
                        item.labelicon) && (
                        <label className="block text-sm font-medium text-[--md-sys-color-on-surface] mb-1">
                          {item.label}
                          {shouldDisplayAsterisk(item) && (
                            <span className="text-red-500 ml-0.5">*</span>
                          )}
                        </label>
                      )}
                      {item.labelicon && (
                        <Button
                          onClick={() => handleButtonClick(item)}
                          size="icon"
                        >
                          <Info />
                        </Button>
                      )}
                    </div>
                  )}
                  {/* Input Fields based on type */}
                  {(item.type === 'text' || item.type === 'password') && (
                    <div className="relative">
                      <Tooltip title={getTooltipText(item)} arrow placement="top">
                        <TextField
                          type={item.type}
                          id={item.field}
                          label={item.labelicon ? '' : item.label}
                          required={shouldDisplayAsterisk(item)}
                          autoComplete="off"
                          name={item.field}
                          value={fieldValue || ''}
                          onChange={e =>
                            handleInputChange(item.field, e.target.value, item)
                          }
                          onBlur={e =>
                            handleBlur(item.field, e.target.value, item)
                          }
                          disabled={isDisabled}
                          placeholder={item.placeHolder || ''}
                          autoFocus={item.autofocus}
                          error={!!renderErrorMessage(item.field, item)}
                          errorMessage={
                            renderErrorMessage(item.field, item) || ''
                          }
                          onClick={e =>
                            item.selectAllOnClick &&
                            (e.target as HTMLInputElement).select()
                          }
                          // Prevent browser validation
                          onInvalid={e => e.preventDefault()}
                        />
                      </Tooltip>
                    </div>
                  )}
                  {/* Textarea */}
                  {/* Number input */}
                  {item.type === 'number' && (
                    <div className="relative">
                      <Tooltip title={getTooltipText(item)} arrow placement="top">
                        <TextField
                          type="number"
                          id={item.field}
                          label={item.labelicon ? '' : item.label}
                          // Remove required attribute to prevent browser validation tooltip
                          required={shouldDisplayAsterisk(item)}
                          name={item.field}
                          value={fieldValue || ''}
                          onChange={e => {
                            const value = e.target.value;
                            if (item.regex) {
                              const regexPattern = new RegExp(item.regex);
                              if (!regexPattern.test(value)) {
                                return;
                              }
                            }
                            handleInputChange(item.field, value, item);
                          }}
                          onBlur={e =>
                            handleBlur(item.field, e.target.value, item)
                          }
                          disabled={isDisabled}
                          autoFocus={item.autofocus}
                          error={!!renderErrorMessage(item.field, item)}
                          errorMessage={
                            renderErrorMessage(item.field, item) || ''
                          }
                          // Prevent browser validation
                          onInvalid={e => e.preventDefault()}
                        />
                      </Tooltip>
                    </div>
                  )}
                  {/* Select dropdown - modified to match the image layout */}

                  {item.type === 'select' && (
                    <div className="relative flex-grow">
                      <Select
                        id={item.field}
                        label={item.labelicon ? '' : item.label}
                        value={fieldValue || ''}
                        required={shouldDisplayAsterisk(item)}
                        onChange={(e: any) =>
                          handleSelectionChange(item.field, e, item)
                        }
                        onBlur={(e: any) => handleBlur(item.field, e, item)}
                        disabled={isDisabled}
                        error={
                          renderErrorMessage(item.field, item)
                            ? renderErrorMessage(item.field, item) + ''
                            : ''
                        }
                        options={sortData(
                          item,
                          filterDataByContext(
                            requiredData[item.selectData || ''] || [],
                            item
                          )
                        ).map((a: any) => ({
                          label: item.selectLabel ? a[item.selectLabel] : '',
                          value: item.selectValue ? a[item.selectValue] : '',
                        }))}
                      />
                    </div>
                  )}
                  {/* Select with search - modified to match the image layout */}
                  {item.type === 'select-search' && (
                    <div className="relative">
                      <Select
                        id={item.field}
                        label={item.labelicon ? '' : item.label}
                        searchable
                        placeholder={item.placeHolder || ''}
                        required={shouldDisplayAsterisk(item)}
                        options={sortData(
                          item,
                          requiredData
                            ? requiredData?.[item.selectData || ''] || []
                            : []
                        ).map((option: any) => ({
                          value: item?.selectValue
                            ? option[item.selectValue]
                            : '',
                          label: item?.selectLabel
                            ? option[item.selectLabel]
                            : '',
                        }))}
                        className="!max-w-full"
                        value={fieldValue || ''}
                        onChange={(value: any) => {
                          // const value = options.input && typeof options.input === 'object' ? (options.input?.id ?? '') : '';
                          handleSelectionChange(item.field, value, item);
                        }}
                        disabled={isDisabled}
                        onBlur={(e: any) => handleBlur(item.field, e, item)}
                        error={
                          renderErrorMessage(item.field, item)
                            ? renderErrorMessage(item.field, item) + ''
                            : ''
                        }
                      />
                    </div>
                  )}
                  {item.type === 'multi-select-search' && (
                    <div className="relative">
                      <Select
                        id={item.field}
                        label={item.labelicon ? '' : item.label}
                        searchable
                        multiple
                        placeholder={`Select ${item.label}`}
                        required={shouldDisplayAsterisk(item)}
                        options={sortData(
                          item,
                          requiredData
                            ? requiredData?.[item.selectData || ''] || []
                            : []
                        ).map((option: any) => ({
                          value: item?.selectValue
                            ? option[item.selectValue]
                            : '',
                          label: item?.selectLabel
                            ? option[item.selectLabel]
                            : '',
                        }))}
                        className="!max-w-full"
                        value={fieldValue || ''}
                        onChange={(value: any) => {
                          // const value = options.input && typeof options.input === 'object' ? (options.input?.id ?? '') : '';
                          handleMultiSelectChange(value, item);
                        }}
                        disabled={isDisabled}
                        onBlur={(e: any) => handleBlur(item.field, e, item)}
                        error={
                          renderErrorMessage(item.field, item)
                            ? renderErrorMessage(item.field, item) + ''
                            : ''
                        }
                      />
                    </div>
                  )}
                  {/* Radio buttons - modified to match the image layout */}
                  {item.type === 'radio' && (
                    <div>
                      <div className="flex flex-col space-y-2">
                        {item.value &&
                          item.value.map(
                            (radioOption: any, radioIndex: number) => (
                              <div
                                key={`radio-${radioIndex}`}
                                className="flex items-center"
                              >
                                <Radio
                                  id={`${item.field}-${radioIndex}`}
                                  name="radio-group"
                                  label={radioOption.key}
                                  value={radioOption.value}
                                  error={!!renderErrorMessage(item.field, item)}
                                  checked={fieldValue === radioOption.value}
                                  onChange={() =>
                                    handleSelectionChange(
                                      item.field,
                                      radioOption.value,
                                      item
                                    )
                                  }
                                  disabled={isDisabled}
                                />
                              </div>
                            )
                          )}
                      </div>
                    </div>
                  )}

                  {/* Button */}
                  {item.type === 'button' && (
                    <Button
                      variant="filled"
                      onClick={(e: any) => handleButtonClick(item, e)}
                      type="button"
                      disabled={!showBasedOn(item.showBasedOn)}
                    >
                      {item.field}
                    </Button>
                  )}
                  {/* Input with search icon */}
                  {item.type === 'inputSearch' && (
                    <div className="relative">
                      <TextField
                        type="text"
                        label={item.labelicon ? '' : item.label}
                        required={shouldDisplayAsterisk(item)}
                        autoComplete="off"
                        id={item.field}
                        name={item.field}
                        value={fieldValue || ''}
                        error={!!renderErrorMessage(item.field, item)}
                        errorMessage={
                          renderErrorMessage(item.field, item) || ''
                        }
                        prefix={
                          <Button
                            size="icon"
                            iconVariant="filled"
                            aria-label="Search"
                            disabled={isDisabled}
                            onClick={() => handleButtonClick(item)}
                          >
                            <Search />
                          </Button>
                        }
                        // Prevent browser validation
                        onInvalid={e => e.preventDefault()}
                      />
                    </div>
                  )}
                  {/* File upload */}
                  {item.type === 'fileUpload' && (
                    <div className="relative">
                      <div className="flex">
                        <TextField
                          id="fileUpload"
                          label={item.labelicon ? '' : item.label}
                          required={shouldDisplayAsterisk(item)}
                          type="text"
                          autoComplete="off"
                          placeholder={item.placeHolder || "Upload Key File"}
                          value={fieldValue || ''}
                          error={!!renderErrorMessage(item.field, item)}
                          errorMessage={
                            renderErrorMessage(item.field, item) || ''
                          }
                          suffix={
                            <label className="!cursor-pointer">
                              <Upload className='!cursor-pointer'/>
                              <input
                                type="file"
                                className="hidden"
                                onChange={e => handleFileSelection(e, item)}
                              />
                            </label>
                          }
                          // Prevent browser validation
                          onInvalid={e => e.preventDefault()}
                        />
                      </div>
                    </div>
                  )}
                  {/* Switch/Toggle */}
                  {item.type === 'switch' && (
                    <div className="flex items-center space-x-3 connection-aws-title">
                      {item.icon && (
                        <Icon className="h-5 w-5 text-gray-500">
                          {item.icon}
                        </Icon>
                      )}
                      <span className="mr-3">{item.label}</span>
                      <Switch
                        id={item.field}
                        label=""
                        checked={!!fieldValue}
                        disabled={isDisabled}
                        onChange={() =>
                          handleInputChange(item.field, !fieldValue, item)
                        }
                      />
                    </div>
                  )}
                  {/* DateTime picker */}
                  {item.type === 'dateTime' && (
                    <div className="relative w-full max-w-full datepicker">
                      <DateTimePicker
                        value={fieldValue ? new Date(fieldValue) : null}
                        label={item.labelicon ? '' : item.label}
                        onChange={(date: any) =>
                          handleDateTimeChange(date, item)
                        }
                        required={shouldDisplayAsterisk(item)}
                        disabled={isDisabled}
                        minDate={getMinDate(item) || new Date()}
                        maxDate={getMaxDate()}
                        format={'MM/dd/yyyy, hh:mm:ss'}
                        error={!!renderErrorMessage(item.field, item)}
                        // errorMessage={renderErrorMessage(item.field, item) + ''}
                        helperText={!!renderErrorMessage(item.field, item) ? renderErrorMessage(item.field, item) + "" : ''}
                        className='!max-w-full'
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      );
    });
  };

  const handleBlur = (field: string, value: any, item?: FormField) => {
    setTouchedFields(prev => ({
      ...prev,
      [field]: true,
    }));
    // Validate the field when the user leaves it
    validateField(field, value, item);
  };

  return (
    <div className="w-full max-w-full feedx-dynamic-form">
      {(configData.breadCrum || data.sequence) && (
        <div>
          {configData.breadCrum && (
            <Typography variant="title-medium" as="h4" className="host-medium-title">{configData.breadCrum} {data.fieldName}</Typography>
          )}
          {data.sequence && (
            <Typography variant="body-small" as="p" className="body-small-text-color">Sequence {data.sequence}</Typography>
          )}
        </div>
      )}

      {/* Form content with MD3 elevation styles */}
      <div className="bg-[--md-sys-color-surface-container-lowest] w-full">
        <div className="px-4 py-5 sm:p-6">
          <form className="space-y-6" noValidate>{renderFormFields()}</form>
        </div>
      </div>
    </div>
  );
};
export default DynamicForm;
