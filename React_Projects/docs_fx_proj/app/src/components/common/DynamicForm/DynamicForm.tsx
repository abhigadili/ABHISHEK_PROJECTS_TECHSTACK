
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import _ from 'lodash';
import { useDynamicPipe } from '@/services/dynamic-pipe/useDynamicPipe';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import { useAlert } from '@/services/alert/useAlert';
import { useAuth } from '@/services/auth/useAuth';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import MultiSelectDropdown from '@/components/common/MultiSelectDropdown/MultiSelectDropdown';

// Date picker components
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useCommonUtils } from '@/services/useCommonUtilService';
import { Icon } from '@mui/material';

interface FormField {
    field: string;
    label: string;
    type: string;
    required?: boolean;
    disabled?: boolean;
    disabledOnEdit?: boolean;
    disableCondField?: string;
    disableCondPar?: string;
    disableCondValue?: any;
    disableBasedOn?: string;
    dispCondField?: string | string[];
    dispCondPar?: string;
    dispCondValue?: any;
    dispNotCondField?: string;
    dispNotCondValue?: any;
    selectData?: string;
    selectValue?: string;
    selectLabel?: string;
    formControl?: string;
    minLength?: number;
    maxLength?: number;
    regExp?: string;
    email?: boolean;
    configCheck?: boolean;
    max?: string;
    isSecret?: boolean;
    hideInput?: boolean;
    hideLabel?: boolean;
    class?: string;
    labelicon?: boolean;
    iconName?: string;
    autofocus?: boolean;
    toolTip?: string;
    dynamicToolTip?: boolean;
    placeHolder?: string;
    selectAllOnClick?: boolean;
    regex?: string;
    changeHandler?: string;
    minDate?: boolean;
    value?: any[];
    icon?: string;
    toggle?: string;
    showBasedOn?: string[];
    clickHandler?: string;
    showOnView?: boolean;
    showButton?: boolean;
    displayCondField?: string;
    displayCondValue?: string[];
    selectionChange?: string;
    handleSelectionChange?: boolean;
    context?: string;
    pipe?: string;
    showLabel?: boolean;
    onFileSelected?: string;
}

interface DataField {
    fields: FormField[];
}

interface DynamicFormProps {
    title: string;
    config?: any;
    data?: any;
    requiredData?: any;
    properties?: any;
    handlers?: any;
    activeFieldDetails?: any;
    onFormStatusChange?: (formGroup: any) => void;
    onIsModifiedChanged?: (isModified: boolean) => void;
    onConnectionTypeChange?: () => void;
}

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
    const [touchedFields, setTouchedFields] = useState<{ [key: string]: boolean }>({});
    const [isEdit, setIsEdit] = useState(false);
    const [formValues, setFormValues] = useState<any>({});
    const [formErrors, setFormErrors] = useState<any>({});
    const [isModified, setIsModified] = useState(false);
    const [previousValues, setPreviousValues] = useState<{ [key: string]: any }>({});
    const [buttonTitle, setButtonTitle] = useState<string>('');
    const [iconType, setIconType] = useState<string>('');
    const [serverInfo, setServerInfo] = useState<any>(requiredData.MAX_CONTROL_RATE ? { MAX_CONTROL_RATE: requiredData.MAX_CONTROL_RATE } : {});

    const serverInfoRef = useRef<any>(requiredData.MAX_CONTROL_RATE ? { MAX_CONTROL_RATE: requiredData.MAX_CONTROL_RATE } : {});
    const [commonProperties, setCommonProperties] = useState<any>({});
    const [searchValues, setSearchValues] = useState<{ [key: string]: string }>({});

    const dynamicPipe: any = useDynamicPipe();
    const uiConfig = useUiConfig();
    const utils = useUtils();
    const alert = useAlert();
    const auth = useAuth();
    const location = useLocation();
    const params = useParams();
    const dialog = useMatDialog();
    const useRefVal = useRef<any>({});
    // const formStatusRef = useRef<any>(false);
    const { isEqualObjects } = useCommonUtils();

    const formStatusRef = useRef<any>({
        initialValidationDone: false,
        lastFormStatus: null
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
                    console.log("Using MAX_CONTROL_RATE from requiredData:", maxControlRate);

                    setServerInfo((prev: any) => ({
                        ...prev,
                        MAX_CONTROL_RATE: maxControlRate
                    }));

                    serverInfoRef.current = {
                        ...serverInfoRef.current,
                        MAX_CONTROL_RATE: maxControlRate
                    };
                } else {
                    // Otherwise fetch from server
                    try {
                        const sinfo = await auth.getServerInfo();
                        console.log("Fetched server info:", sinfo);

                        if (sinfo) {
                            setServerInfo(sinfo);
                            serverInfoRef.current = sinfo;
                        }
                    } catch (error) {
                        console.error("Error fetching server info:", error);
                        // Set default MAX_CONTROL_RATE if server info fetch fails
                        setServerInfo((prev: any) => ({
                            ...prev,
                            MAX_CONTROL_RATE: 5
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
                console.error("Error initializing DynamicForm:", error);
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
            setIconType(btnTitle === 'Add' ? 'plus' : (isView ? 'edit' : 'edit-white'));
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
    }, [data]);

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
            errors: formErrors
        };

        // Call onFormStatusChange once with the initial form status
        if (!formStatusRef.current.initialStatusSent) {
            formStatusRef.current.initialStatusSent = true;
            formStatusRef.current.lastFormStatus = formStatus;
            onFormStatusChange(formStatus);
            return;
        }

        // For subsequent changes, set up a debounced call
        if (formStatusRef.current.timeoutId) {
            clearTimeout(formStatusRef.current.timeoutId);
        }

        formStatusRef.current.timeoutId = setTimeout(() => {
            // Only update if the form status has actually changed
            if (JSON.stringify(formStatusRef.current.lastFormStatus) !== JSON.stringify(formStatus)) {
                formStatusRef.current.lastFormStatus = formStatus;
                onFormStatusChange(formStatus);
            }
        }, 100); // 100ms debounce

        return () => {
            if (formStatusRef.current?.timeoutId) {
                clearTimeout(formStatusRef.current.timeoutId);
            }
        };
    }, [formValues, formErrors, onFormStatusChange]);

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
                return item.dispCondField.every((element) => {
                    const value = _.get(item.dispCondPar ? eval(item.dispCondPar) : data, element);
                    return value === item.dispCondValue[element];
                });
            } else {
                const value = _.get(item.dispCondPar ? eval(item.dispCondPar) : data, item.dispCondField);

                if (item.dispCondValue && item.dispCondValue[item.dispCondField]?.in) {
                    return item.dispCondValue[item.dispCondField].in.includes(value);
                }
                return value === item.dispCondValue;
            }
        }

        if (item.dispNotCondField) {
            const value = _.get(item.dispCondPar ? eval(item.dispCondPar) : data, item.dispNotCondField);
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
            const value = _.get(item.disableCondPar ? eval(item.disableCondPar) : data, item.disableCondField);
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
        const parCond = _.get(item.disableCondPar ? eval(item.disableCondPar) : data, item.disableCondField || '');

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
                Object.keys(utils.removeEmptyFields({ ...newValues })).forEach((key) => {
                    data[key] = newValues[key];
                });
            }

            return newValues;
        });

        setTouchedFields(prev => ({
            ...prev,
            [field]: true
        }));

        setIsModified(true);

        // Call change handler if provided
        if (item?.changeHandler && handlers && typeof handlers[item.changeHandler] === 'function') {
            handlers[item.changeHandler]({ value: formValues });
        }

        // Validate the field
        validateField(field, value, item);
    };

    // Handle selection changes for dropdowns
    const handleSelectionChange = (field: string, value: any, item: FormField) => {
        handleInputChange(field, value, item);

        if (item.selectionChange && handlers && typeof handlers[item.selectionChange] === 'function') {
            handlers[item.selectionChange]({ value: formValues }, item, value, 'fromSelectionChange');
        }

        setTouchedFields(prev => ({
            ...prev,
            [field]: true
        }));

    };

    // Handle option selection
    const handleOptionChange = (option: any, item: FormField) => {
        if (!option) {
            if (handlers && typeof handlers[item.toggle || ''] === 'function' && isEdit) {
                handlers[item.toggle || ''](item);
            }
            return;
        }

        if (item.handleSelectionChange) {
            const previousValue = previousValues[item.field];
            const currentValue = formValues[item.field];
            const selectedValue = option[item.selectValue || ''];

            if (currentValue === previousValue && item.selectionChange && handlers) {
                handlers[item.selectionChange]({ value: formValues }, item, formValues[item.field], 'fromHandleChange');
            }
        }

        setTouchedFields(prev => ({
            ...prev,
            [option]: true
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
    const handleFileSelection = (event: React.ChangeEvent<HTMLInputElement>, item: FormField) => {
        if (handlers && typeof handlers[item.onFileSelected || ''] === 'function') {
            handlers[item.onFileSelected || ''](event, item.field);
        }
    };

    // Handle date/time changes
    const handleDateTimeChange = (value: Date | null, item: FormField) => {
        if (!value) return;

        let selectedDateTime = new Date(value);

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
            return (a[item.selectLabel] || '').localeCompare(b[item.selectLabel] || '');
        });
    };

    // Filter data by context
    const filterDataByContext = (data: any[], item: FormField): any[] => {
        if (!data) return [];

        const context = item.context;
        const selectedDataType = formValues[context || ''];

        if (formValues.dataType === 'String' || formValues.dataType === 'Boolean') {
            return data.filter((entry: any) => entry.context === selectedDataType || !entry.context);
        }

        if (item.selectData === "TransformType") {
            return data.filter((entry: any) => entry.context === selectedDataType);
        }

        if (item.field === "format" && formValues.transform !== "DateTransform") {
            return data.filter((entry: any) => entry.context === "RCX-Format");
        }

        if (item.field === 'transformExpr' && item.selectData === 'DateFormatType') {
            return data
                .filter((entry: any) => entry.context === "RCX-Format")
                .filter((entry: any) => !formValues.format || entry.value !== formValues.format);
        }

        return data;
    };

    const validateField = (field: string, value: any, item?: FormField): boolean => {
        const errors: any = { ...formErrors };
        let isValid = true;

        // Required validation
        if (item?.required && (value === undefined || value === null || value === '')) {
            errors[field] = { required: true };
            isValid = false;
        } else if (item?.minLength && typeof value === 'string' && value.length < item.minLength) {
            errors[field] = { minlength: { requiredLength: item.minLength } };
            isValid = false;
        } else if (item?.maxLength && typeof value === 'string' && value.length > item.maxLength) {
            errors[field] = { maxlength: { requiredLength: item.maxLength } };
            isValid = false;
        } else if (item?.email && typeof value === 'string' && !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/.test(value)) {
            errors[field] = { email: true };
            isValid = false;
        } else if (item?.regExp && typeof value === 'string' && !new RegExp(item.regExp).test(value)) {
            errors[field] = { pattern: true };
            isValid = false;
        } else if (item?.configCheck && item.max) {
            // Use serverInfoRef for more consistent access
            const maxValue = serverInfoRef.current[item.max] || requiredData.MAX_CONTROL_RATE || 5;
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
            if (!item.required || !displayConditionBased(item) || item.hideInput || item.disableCondValue) return;

            const value = formValues[item.field];

            // If field is required and empty
            if (value === undefined || value === null || value === '') {
                newErrors[item.field] = { required: true };
            } else if (item.minLength && typeof value === 'string' && value.length < item.minLength) {
                newErrors[item.field] = { minlength: { requiredLength: item.minLength } };
            } else if (item.maxLength && typeof value === 'string' && value.length > item.maxLength) {
                newErrors[item.field] = { maxlength: { requiredLength: item.maxLength } };
            } else if (item.email && typeof value === 'string' && !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$/.test(value)) {
                newErrors[item.field] = { email: true };
            } else if (item.regExp && typeof value === 'string' && !new RegExp(item.regExp).test(value)) {
                newErrors[item.field] = { pattern: true };
            } else if (item.configCheck && item.max) {
                // Use serverInfoRef for more consistent access
                const maxValue = serverInfoRef.current[item.max] || requiredData.MAX_CONTROL_RATE || 5;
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
            [field]: value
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
            message = `Please enter ${item.label.toLowerCase()}`;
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
        return (
            <p className="mt-1 text-sm text-red-600">
                {message}
            </p>
        );
    };

    // Render form fields
    const renderFormFields = () => {
        return dataFields.map((dataField, dfIndex) => (
            <div key={`datafield-${dfIndex}`} className="mb-6">
                <div className="flex -mx-2">
                    {dataField.fields.map((item, itemIndex) => {
                        if (!displayConditionBased(item) || item.hideInput) return null;

                        const isDisabled = isView || disableConditionBased(item);
                        const fieldValue = formValues[item.field];
                        const fieldError = formErrors[item.field];
                        const fieldClass = item.class || 'w-full md:w-1/2 pr-6';

                        return (
                            <div
                                key={`field-${dfIndex}-${itemIndex}`}
                                className={fieldClass}
                            >
                                {/* Field Label */}
                                {!item.hideLabel && (
                                    <div className="mb-1 flex items-center">
                                        <label className="block text-sm font-medium text-black">
                                            {item.label}
                                            {shouldDisplayAsterisk(item) && <span className="text-red-500 ml-0.5">*</span>}
                                        </label>
                                        {item.labelicon && (
                                            <button
                                                onClick={() => handleButtonClick(item)}
                                                className="ml-1 text-gray-400 hover:text-gray-500"
                                                title="Info"
                                            >
                                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2h-1V9z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* Input Fields based on type */}
                                {(item.type === 'text' || item.type === 'password') && (
                                    <div className="relative">
                                        <input
                                            type={item.type}
                                            id={item.field}
                                            name={item.field}
                                            value={fieldValue || ''}
                                            onChange={(e) => handleInputChange(item.field, e.target.value, item)}
                                            onBlur={(e) => handleBlur(item.field, e.target.value, item)}
                                            disabled={isDisabled}
                                            placeholder={item.placeHolder || ''}
                                            autoFocus={item.autofocus}
                                            title={getTooltipText(item)}
                                            onClick={(e) => item.selectAllOnClick && (e.target as HTMLInputElement).select()}
                                            className={`block w-full px-3 py-2 border ${fieldError && touchedFields[item.field] ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
                                        />
                                        {renderErrorMessage(item.field, item)}
                                    </div>
                                )}

                                {/* Textarea */}
                                {/* Number input */}
                                {item.type === 'number' && (
                                    <div className="relative">
                                        <input
                                            type="number"
                                            id={item.field}
                                            name={item.field}
                                            value={fieldValue || ''}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                if (item.regex) {
                                                    const regexPattern = new RegExp(item.regex);
                                                    if (!regexPattern.test(value)) {
                                                        return;
                                                    }
                                                }
                                                handleInputChange(item.field, Number(value), item);
                                            }}
                                            onBlur={(e) => handleBlur(item.field, e.target.value, item)}
                                            disabled={isDisabled}
                                            autoFocus={item.autofocus}
                                            title={getTooltipText(item)}
                                            className={`block w-full px-3 py-2 border ${fieldError && touchedFields[item.field] ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
                                        />
                                        {renderErrorMessage(item.field, item)}
                                    </div>
                                )}

                                {/* Select dropdown - modified to match the image layout */}
                                {item.type === 'select' && (
                                    <div className="relative">
                                        <select
                                            id={item.field}
                                            name={item.field}
                                            value={fieldValue || ''}
                                            onChange={(e) => handleSelectionChange(item.field, e.target.value, item)}
                                            onBlur={(e) => handleBlur(item.field, e.target.value, item)}
                                            disabled={isDisabled}
                                            className={`block w-full px-3 py-2 border ${fieldError && touchedFields[item.field] ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
                                        >
                                            <option value="">Select {item.label}</option>
                                            {sortData(item, filterDataByContext(requiredData[item.selectData || ''] || [], item)).map((option: any, optIndex: number) => (
                                                <option
                                                    key={`option-${optIndex}`}
                                                    value={item.selectValue ? option[item.selectValue] : option}
                                                    onClick={() => handleOptionChange(option, item)}
                                                >
                                                    {item.selectLabel ? option[item.selectLabel] : option}
                                                </option>
                                            ))}
                                        </select>
                                        {/* <div className=" inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                                            <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                        </div> */}
                                        {/* {renderErrorMessage(item.field, item)} */}
                                        {fieldError && touchedFields[item.field] && fieldError.required && (
                                            <p className="mt-1 text-sm text-red-600">
                                                {`Please select ${item.label.toLowerCase()}`}
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Select with search - modified to match the image layout */}
                                {item.type === 'select-search' && (
                                    <div className="relative">
                                        <MultiSelectDropdown
                                            placeholder={`Select ${item.label}`}
                                            searchPlaceholder={`Search ${item.label}`}
                                            options={sortData(item, requiredData[item.selectData || ''] || []).map((option: any) => ({
                                                id: item.selectValue ? option[item.selectValue] : option,
                                                name: item.selectLabel ? option[item.selectLabel] : option
                                            }))}
                                            selectedValues={fieldValue ? [{
                                                id: fieldValue,
                                                name: requiredData[item.selectData || '']?.find((o: any) =>
                                                    o[item.selectValue || '_id'] === fieldValue)?.[item.selectLabel || 'name'] || fieldValue
                                            }] : []}
                                            multiple={false}
                                            fieldName={item.field}
                                            onValueChange={(options: any) => {
                                                const value = options.input && typeof options.input === 'object' ? (options.input?.id ?? '') : '';
                                                handleSelectionChange(item.field, value, item);
                                            }}
                                            onEmptySelection={(filedName: any) => {
                                                const value = '';
                                                handleSelectionChange(filedName, value, item);
                                            }}
                                            isDisabled={isDisabled}
                                        />
                                        {/* {renderErrorMessage(item.field, item)} */}
                                        {fieldError && touchedFields[item.field] && fieldError.required && (
                                            <p className="mt-1 text-sm text-red-600">
                                                {`Please select ${item.label.toLowerCase()}`}
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Radio buttons - modified to match the image layout */}
                                {item.type === 'radio' && (
                                    <div className="mt-2">
                                        <div className="flex flex-col space-y-2">
                                            {item.value && item.value.map((radioOption: any, radioIndex: number) => (
                                                <div key={`radio-${radioIndex}`} className="flex items-center">
                                                    <input
                                                        id={`${item.field}-${radioIndex}`}
                                                        name={item.field}
                                                        type="radio"
                                                        value={radioOption.value}
                                                        checked={fieldValue === radioOption.value}
                                                        onChange={() => handleSelectionChange(item.field, radioOption.value, item)}
                                                        disabled={isDisabled}
                                                        className={`h-4 w-4 border-gray-300 focus:ring-blue-500 ${isDisabled
                                                            ? 'bg-gray-200 text-gray-400 opacity-60'
                                                            : 'text-blue-600'
                                                            }`}
                                                    />
                                                    <label htmlFor={`${item.field}-${radioIndex}`} className="ml-2 block text-sm text-gray-700">
                                                        {radioOption.key}
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                        {fieldError && fieldError.required && (
                                            <p className="mt-1 text-sm text-red-600">
                                                {`Please select ${item.label.toLowerCase()}`}
                                            </p>
                                        )}
                                    </div>
                                )}


                                {/* Button */}
                                {item.type === 'button' && (
                                    <button
                                        onClick={(e: any) => handleButtonClick(item, e)}
                                        type="button"
                                        disabled={!showBasedOn(item.showBasedOn)}
                                        className={`inline-flex items-center mt-6 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-[#0b4a87] hover:bg-[#093a6b] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${!showBasedOn(item.showBasedOn) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        {item.field}</button>

                                )}
                                {/* Input with search icon */}
                                {item.type === 'inputSearch' && (
                                    <div className="relative">
                                        <input
                                            type="text"
                                            id={item.field}
                                            name={item.field}
                                            value={fieldValue || ''}
                                            readOnly
                                            className={`block w-full px-3 py-2 border ${fieldError && touchedFields[item.field] ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm${isDisabled ? 'bg-gray-100 text-gray-500' : ''} pr-10`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleButtonClick(item)}
                                            className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500 hover:text-gray-700"
                                        >
                                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                            </svg>
                                        </button>
                                        {renderErrorMessage(item.field, item)}
                                    </div>
                                )}

                                {/* File upload */}
                                {item.type === 'fileUpload' && (
                                    <div className="relative">
                                        <div className="flex">
                                            <input
                                                type="text"
                                                readOnly
                                                placeholder="Upload Key File"
                                                value={fieldValue || ''}
                                                className={`block w-full px-3 py-2 border ${fieldError && touchedFields[item.field] ? 'border-red-500' : 'border-gray-300'} rounded-l-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
                                            />
                                            <label className="cursor-pointer inline-flex items-center px-3 py-2 border border-l-0 border-gray-300 rounded-r-md bg-gray-50 hover:bg-gray-100">
                                                <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                                </svg>
                                                <input
                                                    type="file"
                                                    className="hidden"
                                                    onChange={(e) => handleFileSelection(e, item)}
                                                />
                                            </label>
                                        </div>
                                        {renderErrorMessage(item.field, item)}
                                    </div>
                                )}

                                {/* Switch/Toggle */}
                                {item.type === 'switch' && (
                                    <div className="flex items-center space-x-3">
                                        {item.icon && (
                                            <Icon className="h-5 w-5 text-gray-500">{item.icon}</Icon>
                                        )}
                                        <span className="mr-3">{item.label}</span>
                                        <button
                                            type="button"
                                            role="switch"
                                            aria-checked={!!fieldValue}
                                            onClick={() => handleInputChange(item.field, !fieldValue, item)}
                                            disabled={isDisabled}
                                            className={`${fieldValue ? 'bg-blue-600' : 'bg-gray-200'} 
                    relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer 
                    transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
                    ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            <span
                                                className={`${fieldValue ? 'translate-x-5' : 'translate-x-0'}
                      pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200`}
                                            />
                                        </button>
                                    </div>
                                )}

                                {/* DateTime picker */}
                                {item.type === 'dateTime' && (
                                    <div className="relative w-full max-w-full">
                                        <DatePicker
                                            selected={fieldValue ? new Date(fieldValue) : null}
                                            onChange={(date: any) => handleDateTimeChange(date, item)}
                                            showTimeSelect
                                            timeFormat="HH:mm"
                                            timeIntervals={15}
                                            dateFormat="MMMM d, yyyy h:mm aa"
                                            minDate={getMinDate(item) || new Date()}
                                            maxDate={getMaxDate()}
                                            disabled={isDisabled}
                                            className={`block w-full max-w-full px-3 py-2 border ${fieldError && touchedFields[item.field] ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''} pr-10`}
                                        />
                                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                        </div>
                                        {renderErrorMessage(item.field, item)}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        ));
    };

    const handleBlur = (field: string, value: any, item?: FormField) => {

        setTouchedFields(prev => ({
            ...prev,
            [field]: true
        }));
        // Validate the field when the user leaves it
        validateField(field, value, item);
    };

    return (
        <div>
            {(configData.breadCrum || data.sequence) && (
                <div>
                    {configData.breadCrum && (
                        <span>
                            {configData.breadCrum} {data.fieldName}
                        </span>
                    )}
                    {data.sequence && (
                        <div>
                            Sequence {data.sequence}
                        </div>
                    )}
                </div>
            )}

            {/* Form content */}
            <div className="px-4 py-5 sm:p-6">
                <form className="space-y-6">
                    {renderFormFields()}
                </form>
            </div>
        </div>
    );

};
export default DynamicForm;