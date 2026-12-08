import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import _ from 'lodash';
import { useDynamicPipe } from '@/services/dynamic-pipe/useDynamicPipe';
import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { useUtils } from '@/services/utils/useUtils';
import { useAlert } from '@/services/alert/useAlert';
import { useAuth } from '@/services/auth/useAuth';
import { useMatDialog } from '@/components/common/MatDialog/MatDialogService';
import DropDownWithSearch from '../DropDownWithSearch/DropDownWithSearch';
// Date picker components
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useCommonUtils } from '@/services/useCommonUtilService';
import { useForm, Controller } from 'react-hook-form';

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
    ref?: any;
    title: string;
    config?: any;
    data?: any;
    requiredData?: any;
    properties?: any;
    handlers?: any;
    activeFieldDetails?: any;
    isAddingNew?: boolean;
    isDeleteRec?: boolean;
    isCopyRec?: boolean;
    isDragRec?: boolean;
    onFormStatusChange?: (formGroup: any) => void;
    onIsModifiedChanged?: (isModified: boolean) => void;
    onConnectionTypeChange?: () => void;
    isNodeClick?: boolean;
}

const UpdatedDynamicForm: React.FC<DynamicFormProps> = ({
    title,
    config,
    data = {},
    requiredData = {},
    properties,
    handlers = {},
    activeFieldDetails,
    isAddingNew,
    isDeleteRec,
    isCopyRec,
    isDragRec,
    onFormStatusChange,
    onIsModifiedChanged,
    onConnectionTypeChange,
    isNodeClick
}) => {
    const [dataFields, setDataFields] = useState<DataField[]>([]);
    const [configData, setConfigData] = useState<any>({});
    const [isView, setIsView] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [isModified, setIsModified] = useState(false);
    const [previousValues, setPreviousValues] = useState<{ [key: string]: any }>({});
    const [buttonTitle, setButtonTitle] = useState<string>('');
    const [iconType, setIconType] = useState<string>('');
    const [serverInfo, setServerInfo] = useState<any>({});
    const [commonProperties, setCommonProperties] = useState<any>({});
    const [searchValues, setSearchValues] = useState<{ [key: string]: string }>({});
    const [showValidationErrors, setShowValidationErrors] = useState<boolean>(!!isNodeClick);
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
        clearErrors
    } = useForm({
        mode: 'all', // Change from 'onBlur' to 'all' for immediate validation
        defaultValues: data || {},
        reValidateMode: 'onChange'
    });

    const formValues = watch();

    const dynamicPipe: any = useDynamicPipe();
    const uiConfig = useUiConfig();
    const utils = useUtils();
    const alert = useAlert();
    const auth = useAuth();
    const location = useLocation();
    const params = useParams();
    const dialog = useMatDialog();
    const useRefVal = useRef<any>({});
    const formStatusRef = useRef<any>(false);
    const { isEqualObjects } = useCommonUtils();

    // Determine if we're in view or edit mode based on the URL
    useEffect(() => {
        const path = location.pathname;
        setIsView(path.includes('/detail/'));
        setIsEdit(path.includes('/edit/'));
    }, [location]);

    // Initialize the form
    useEffect(() => {
        const initForm = async () => {
            // Get server info
            const sinfo = await auth.getServerInfo();
            setServerInfo(sinfo);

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

        if (!isEqualObjects(useRefVal.current, { config, title, data })) {
            initForm();
            useRefVal.current = { config, title, data };
        }
    }, [config, title, data, auth, uiConfig, reset]);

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
                    errors: { ...errors }
                };

                if (!formStatusRef.current || (formStatusRef.current && !isEqualObjects(formStatusRef.current, formStatus))) {
                    formStatusRef.current = formStatus;
                    onFormStatusChange(formStatus);
                }
            }
            if (isAddingNew || isCopyRec) {
                setTimeout(() => {
                    validateRequiredFields();
                }, 300);
            }
        }
    }, [formValues, errors, isValid, onFormStatusChange, isAddingNew, isDeleteRec, isCopyRec, isDragRec]);

    //Update data object with form values
    useEffect(() => {
        if (data && isDirty && !isAddingNew && !isCopyRec) {
            Object.keys(utils.removeEmptyFields({ ...formValues })).forEach((key) => {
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
        if (isNodeClick) {
            validateRequiredFields();
            setShowValidationErrors(false);
        }
    }, [dataFields, trigger, isNodeClick]);

    const validateRequiredFields = () => {
        // Don't validate required fields on initial load
        // Only validate fields that have been touched
        if (dataFields.length > 0 && (Object.keys(touchedFields).length > 0 || isNodeClick)) {
            // Trigger validation for all required fields
            const requiredFieldNames = dataFields
                .flatMap(dataField =>
                    dataField.fields
                        .filter(field => field.required && displayConditionBased(field) && (touchedFields[field.field] || isNodeClick))
                        .map(field => field.field)
                );

            if (requiredFieldNames.length > 0) {
                trigger(requiredFieldNames);
            }
        }
    }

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
        setValue(field, value, { shouldValidate: true, shouldDirty: true, shouldTouch: true });

        // Call change handler if provided
        if (item?.changeHandler && handlers && typeof handlers[item.changeHandler] === 'function') {
            handlers[item.changeHandler]({ value: getValues() });
        }
    };

    // Handle selection changes for dropdowns
    const handleSelectionChange = (field: string, value: any, item: FormField) => {
        handleInputChange(field, value, item);

        if (item.selectionChange && handlers && typeof handlers[item.selectionChange] === 'function') {
            handlers[item.selectionChange]({ value: getValues() }, item, value, 'fromSelectionChange');
        }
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
            const currentValue = getValues(item.field);
            const selectedValue = option[item.selectValue || ''];

            if (currentValue === previousValue && item.selectionChange && handlers) {
                handlers[item.selectionChange]({ value: getValues() }, item, getValues(item.field), 'fromHandleChange');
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

    // Handle search input change for select-search
    const handleSearchChange = (field: string, value: string) => {
        setSearchValues(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Render error message for a field
    const renderErrorMessage = (field: string, item: FormField) => {
        const error = errors[field];
        const isTouched = touchedFields[field] || isNodeClick;
        if (!error || !isTouched) return null;

        let message = '';
        if (error.type === 'required') {
            message = `Please enter ${item.label.toLowerCase()}`;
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
                <div className="flex flex-wrap -mx-2">
                    {dataField.fields.map((item, itemIndex) => {
                        if (!displayConditionBased(item) || item.hideInput) return null;
                        const lengthOfItems = dataField.fields.filter(itemFilter => !(!displayConditionBased(itemFilter) || itemFilter.hideInput)).length;

                        const isDisabled = isView || disableConditionBased(item);
                        const fieldClass = item.class || `w-full md:w-1/${lengthOfItems === 1 ? 2 : lengthOfItems} pr-6`;
                        // const fieldClass = item.class || 'right-box';

                        // Define validation rules based on field properties
                        const getValidationRules = (item: FormField) => {
                            const rules: any = {};

                            if (item.required && (!item.disableCondField || (item.disableCondField && _.get(item.disableCondPar ? eval(item.disableCondPar) : data, item.disableCondField || '')))) {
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
                                    return value <= serverInfo[item.max || -1] || `Entered value cannot exceed ${serverInfo[item.max || -1]}.`;
                                };
                            }

                            return rules;
                        };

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
                                        <Controller
                                            name={item.field}
                                            control={control}
                                            rules={getValidationRules(item)}
                                            render={({ field, fieldState }) => (
                                                <>
                                                    <input
                                                        type={item.type}
                                                        id={item.field}
                                                        placeholder={item.placeHolder || ''}
                                                        autoFocus={item.autofocus}
                                                        title={getTooltipText(item)}
                                                        onClick={(e) => item.selectAllOnClick && (e.target as HTMLInputElement).select()}
                                                        className={`block w-full px-3 py-2 border ${fieldState.error ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
                                                        disabled={isDisabled}
                                                        {...field}
                                                        onChange={(e) => {
                                                            field.onChange(e);
                                                            if (item.changeHandler && handlers && typeof handlers[item.changeHandler] === 'function') {
                                                                handlers[item.changeHandler]({ value: getValues() });
                                                            }
                                                        }}
                                                    />
                                                    {fieldState.error && (fieldState.isTouched || isNodeClick) && (
                                                        <p className="mt-1 text-sm text-red-600">
                                                            {fieldState.error.type === 'required'
                                                                ? `Please enter ${item.label.toLowerCase()}`
                                                                : fieldState.error.type === 'minLength'
                                                                    ? `Entered value cannot be less than ${item.minLength} characters length.`
                                                                    : fieldState.error.type === 'maxLength'
                                                                        ? `Entered value cannot exceed ${item.maxLength} characters length.`
                                                                        : fieldState.error.type === 'pattern'
                                                                            ? `Please enter valid ${item.label.toLowerCase()}.`
                                                                            : fieldState.error.message || `Please enter valid ${item.label.toLowerCase()}.`
                                                            }
                                                        </p>
                                                    )}
                                                </>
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
                                                    <textarea
                                                        id={item.field}
                                                        placeholder={item.placeHolder || ''}
                                                        autoFocus={item.autofocus}
                                                        className={`block w-full px-3 py-2 border ${fieldState.error ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
                                                        disabled={isDisabled}
                                                        {...field}
                                                        onChange={(e) => {
                                                            field.onChange(e);
                                                            if (item.changeHandler && handlers && typeof handlers[item.changeHandler] === 'function') {
                                                                handlers[item.changeHandler]({ value: getValues() });
                                                            }
                                                        }}
                                                    />
                                                    {fieldState.error && (fieldState.isTouched || isNodeClick) && (
                                                        <p className="mt-1 text-sm text-red-600">
                                                            {fieldState.error.type === 'required'
                                                                ? `Please enter ${item.label.toLowerCase()}`
                                                                : fieldState.error.message || `Please enter valid ${item.label.toLowerCase()}.`
                                                            }
                                                        </p>
                                                    )}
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
                                                    <input
                                                        type="number"
                                                        id={item.field}
                                                        placeholder={item.placeHolder || ''}
                                                        autoFocus={item.autofocus}
                                                        title={getTooltipText(item)}
                                                        className={`block w-full px-3 py-2 border ${fieldState.error ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
                                                        disabled={isDisabled}
                                                        {...field}
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            if (item.regex) {
                                                                const regexPattern = new RegExp(item.regex);
                                                                if (!regexPattern.test(value)) {
                                                                    return;
                                                                }
                                                            }
                                                            field.onChange(Number(value));
                                                            if (item.changeHandler && handlers && typeof handlers[item.changeHandler] === 'function') {
                                                                handlers[item.changeHandler]({ value: getValues() });
                                                            }
                                                        }}
                                                    />
                                                    {fieldState.error && (fieldState.isTouched || isNodeClick) && (
                                                        <p className="mt-1 text-sm text-red-600">
                                                            {fieldState.error.type === 'required'
                                                                ? `Please enter ${item.label.toLowerCase()}`
                                                                : fieldState.error.message || `Please enter valid ${item.label.toLowerCase()}.`
                                                            }
                                                        </p>
                                                    )}
                                                </>
                                            )}
                                        />
                                    </div>
                                )}

                                {/* Select dropdown */}
                                {item.type === 'select' && (
                                    <div className="relative">
                                        <Controller
                                            name={item.field}
                                            control={control}
                                            rules={getValidationRules(item)}
                                            render={({ field, fieldState }) => (
                                                <>
                                                    <select
                                                        id={item.field}
                                                        className={`block w-full px-3 py-2 border ${fieldState.error ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
                                                        disabled={isDisabled}
                                                        {...field}
                                                        onChange={(e) => {
                                                            field.onChange(e);
                                                            if (item.selectionChange && handlers && typeof handlers[item.selectionChange] === 'function') {
                                                                handlers[item.selectionChange]({ value: getValues() }, item, e.target.value, 'fromSelectionChange');
                                                            }
                                                        }}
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
                                                    {fieldState.error && (fieldState.isTouched || isNodeClick) && fieldState.error.type === 'required' && (
                                                        <p className="mt-1 text-sm text-red-600">
                                                            {`Please select ${item.label.toLowerCase()}`}
                                                        </p>
                                                    )}
                                                </>
                                            )}
                                        />
                                    </div>
                                )}

                                {/* Select with search */}
                                {item.type === 'select-search' && (
                                    <div className="relative">
                                        <Controller
                                            name={item.field}
                                            control={control}
                                            rules={getValidationRules(item)}
                                            render={({ field, fieldState }) => (
                                                <>
                                                    <DropDownWithSearch
                                                        key={itemIndex}
                                                        placeHolder={`Select ${item.label}`}
                                                        placeHolderSearchBox={`${item.label}`}
                                                        selectBoxOptions={sortData(item, requiredData[item.selectData || ''] || []).map((option: any) => ({
                                                            id: item.selectValue ? option[item.selectValue] : option,
                                                            name: item.selectLabel ? option[item.selectLabel] : option
                                                        }))}
                                                        selectedValue={field.value ? [{
                                                            id: field.value,
                                                            name: requiredData[item.selectData || '']?.find((o: any) =>
                                                                o[item.selectValue || '_id'] === field.value)?.[item.selectLabel || 'name'] || field.value
                                                        }] : []}
                                                        multiple={false}
                                                        fieldName={item.field}
                                                        isAllSelectedToDisplay={false}
                                                        disabled={isDisabled}
                                                        onValueChange={(options: { input: any; }) => {
                                                            const value = options.input && typeof options.input === 'object' ? (options.input?.id ?? '') : '';
                                                            field.onChange(value);
                                                            if (item.selectionChange && handlers && typeof handlers[item.selectionChange] === 'function') {
                                                                handlers[item.selectionChange]({ value: getValues() }, item, value, 'fromSelectionChange');
                                                            }
                                                        }}
                                                        onEmptySelection={(fieldName: any) => {
                                                            field.onChange('');
                                                            if (item.selectionChange && handlers && typeof handlers[item.selectionChange] === 'function') {
                                                                handlers[item.selectionChange]({ value: getValues() }, item, '', 'fromSelectionChange');
                                                            }
                                                        }}
                                                    />

                                                    {fieldState.error && fieldState.error.type === 'required' && (fieldState.isTouched || isNodeClick) && (
                                                        <p className="mt-1 text-sm text-red-600">
                                                            {`Please select ${item.label.toLowerCase()}`}
                                                        </p>
                                                    )}
                                                </>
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
                                                }
                                            }}
                                            render={({ field, fieldState }) => (
                                                <>
                                                    <div className="flex flex-col space-y-2">
                                                        {item.value && item.value.map((radioOption: any, radioIndex: number) => (
                                                            <div key={`radio-${radioIndex}`} className="flex items-center">
                                                                <input
                                                                    id={`${item.field}-${radioIndex}`}
                                                                    name={item.field}
                                                                    type="radio"
                                                                    value={radioOption.value}
                                                                    checked={field.value === radioOption.value}
                                                                    onChange={() => {
                                                                        field.onChange(radioOption.value);
                                                                        // Clear any validation errors when a value is selected
                                                                        if (item.required && errors[item.field]) {
                                                                            clearErrors(item.field);
                                                                        }
                                                                        if (item.selectionChange && handlers && typeof handlers[item.selectionChange] === 'function') {
                                                                            handlers[item.selectionChange]({ value: getValues() }, item, radioOption.value, 'fromSelectionChange');
                                                                        }
                                                                    }}
                                                                    disabled={isDisabled}
                                                                    className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                                                                />
                                                                <label htmlFor={`${item.field}-${radioIndex}`} className="ml-2 block text-sm text-gray-700">
                                                                    {radioOption.key}
                                                                </label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    {fieldState.error && (fieldState.isTouched || isNodeClick) && (
                                                        <p className="mt-1 text-sm text-red-600">
                                                            {fieldState.error.message}
                                                        </p>
                                                    )}
                                                </>
                                            )}
                                        />
                                    </div>
                                )}

                                {/* Button */}
                                {item.type === 'button' && (
                                    <button
                                        onClick={() => handleButtonClick(item)}
                                        disabled={!showBasedOn(item.showBasedOn)}
                                        className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${!showBasedOn(item.showBasedOn) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        {item.field}
                                    </button>
                                )}

                                {/* Input with search icon */}
                                {item.type === 'inputSearch' && (
                                    <div className="relative">
                                        <Controller
                                            name={item.field}
                                            control={control}
                                            render={({ field }) => (
                                                <>
                                                    <input
                                                        type="text"
                                                        id={item.field}
                                                        disabled={isDisabled}
                                                        readOnly
                                                        className={`block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm${isDisabled ? 'bg-gray-100 text-gray-500' : ''} pr-10`}
                                                        {...field}
                                                    />
                                                    <button
                                                        type="button"
                                                        disabled={isDisabled}
                                                        onClick={() => handleButtonClick(item)}
                                                        className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500 hover:text-gray-700"
                                                    >
                                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                                        </svg>
                                                    </button>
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
                                                render={({ field }) => (
                                                    <>
                                                        <input
                                                            type="text"
                                                            readOnly
                                                            disabled={isDisabled}
                                                            placeholder="Upload Key File"
                                                            className={`block w-full px-3 py-2 border border-gray-300 rounded-l-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
                                                            {...field}
                                                        />
                                                        <label className="cursor-pointer inline-flex items-center px-3 py-2 border border-l-0 border-gray-300 rounded-r-md bg-gray-50 hover:bg-gray-100">
                                                            <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                                            </svg>
                                                            <input
                                                                type="file"
                                                                className="hidden"
                                                                disabled={isDisabled}
                                                                onChange={(e) => handleFileSelection(e, item)}
                                                            />
                                                        </label>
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
                                            <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                                            </svg>
                                        )}
                                        <span className="mr-3">{item.label}</span>
                                        <Controller
                                            name={item.field}
                                            control={control}
                                            render={({ field }) => (
                                                <button
                                                    type="button"
                                                    role="switch"
                                                    aria-checked={!!field.value}
                                                    onClick={() => {
                                                        field.onChange(!field.value);
                                                        if (item.changeHandler && handlers && typeof handlers[item.changeHandler] === 'function') {
                                                            handlers[item.changeHandler]({ value: getValues() });
                                                        }
                                                    }}
                                                    disabled={isDisabled}
                                                    className={`${field.value ? 'bg-blue-600' : 'bg-gray-200'} 
                                                        relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer 
                                                        transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
                                                        ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                >
                                                    <span
                                                        className={`${field.value ? 'translate-x-5' : 'translate-x-0'}
                                                            pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200`}
                                                    />
                                                </button>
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
                                                            let selectedDateTime = new Date(date);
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
                                                            field.onChange(selectedDateTime.toISOString());
                                                            if (item.changeHandler && handlers && typeof handlers[item.changeHandler] === 'function') {
                                                                handlers[item.changeHandler]({ value: getValues() });
                                                            }
                                                        }}
                                                        showTimeSelect
                                                        timeFormat="HH:mm"
                                                        timeIntervals={15}
                                                        dateFormat="MMMM d, yyyy h:mm aa"
                                                        minDate={getMinDate(item) || new Date()}
                                                        maxDate={getMaxDate()}
                                                        disabled={isDisabled}
                                                        className={`block w-full px-3 py-2 border ${fieldState.error ? 'border-red-500' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
                                                    />
                                                    {fieldState.error && (fieldState.isTouched || isNodeClick) && (
                                                        <p className="mt-1 text-sm text-red-600">
                                                            {fieldState.error.type === 'required'
                                                                ? `Please select ${item.label.toLowerCase()}`
                                                                : fieldState.error.message || `Please select valid ${item.label.toLowerCase()}.`
                                                            }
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
                    })}
                </div>
            </div>
        ));
    };

    return (
        <div>
            {(configData.breadCrum || data.sequence) && (
                <div>
                    {configData.breadCrum && (
                        <span className="text-base text-black font-semibold">
                            {configData.breadCrum} {data.fieldName}
                        </span>
                    )}
                    {data.sequence && (
                        <div className="text-xs text-gray-400">
                            Sequence {data.sequence}
                        </div>
                    )}
                </div>
            )}
            {/* Form content */}
            <div className="px-2 py-6 sm:py-6 sm:px-2 right-panel-main-content dynamic-form-new" id={'dynamic-form-new'}>
                <form className="space-y-6" onSubmit={handleSubmit(() => { })}>
                    {renderFormFields()}
                </form>
            </div>
        </div>
    );
};

export default UpdatedDynamicForm;
