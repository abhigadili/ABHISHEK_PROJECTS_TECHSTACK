import React, { useEffect, useState } from 'react';
import { FormControl, FormHelperText } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { Button, Dialog, TextField, Select, DateTimePicker } from '@lm-org/rds';
import { Calendar } from 'lucide-react';
import { useUtils } from '@/services/utils/useUtils';

interface IntegrationParameter {
  name: string;
  type: string;
  value: string;
  _id?: string;
}

interface ParameterVariable {
  label: string;
  value: string;
  valueType: string;
  context: string;
}

interface CreateEditIntegrationParameterProps {
  isOpen: boolean;
  onClose: () => void;
  data: {
    row: any;
    handlers: any;
    templateType?: string;
    allParameters?: any[];
  };
  onSave: (result: IntegrationParameter) => void;
}

const CreateEditIntegrationParameter: React.FC<
  CreateEditIntegrationParameterProps
> = ({ isOpen, onClose, data, onSave }) => {
  const { duplicateNameValidator } = useUtils();
  const { handlers, templateType } = data;
  const [existingParameters, setExistingParameters] = useState<any[]>([]);

  const [parameterVariables, setParameterVariables] = useState<
    ParameterVariable[]
  >([]);
  const [isEditing, setIsEditing] = useState(false);
  const [originalName, setOriginalName] = useState('');

  // Initialize form data
  const initialData =
    !Array.isArray(data.row) && data.row
      ? { ...data.row }
      : { name: '', type: '', value: '' };

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isValid, touchedFields },
    trigger,
  } = useForm<IntegrationParameter>({
    defaultValues: initialData,
    mode: 'onTouched',
  });

  const parameterName = watch('name');
  const parameterType = watch('type');
  const parameterValue = watch('value');

  // Create validator for parameter name using the utility function
  const validateName = (name: string) => {
    const validator = duplicateNameValidator(
      originalName,
      parameterVariables || []
    );
    const result = validator(name);
    return result.isValid
      ? true
      : result.error ||
          'This parameter name is already taken, please try with another one.';
  };

  // Load parameter data (equivalent to loadParameterData in Angular)
  const loadParameterData = () => {
    const enumData = handlers?.getEnumsByType('IntegrationParameters');
    if (enumData && Array.isArray(enumData)) {
      const filteredParameters = enumData.filter(
        parameter => parameter.context === templateType
      );
      setParameterVariables(filteredParameters);
    }
  };

  // Get available parameters (filtering out already used ones)
  const getAvailableParameters = () => {
    const usedParameterNames = (data.allParameters || [])
      .map(param => param.name)
      .filter(name => name !== originalName);

    return parameterVariables.filter(
      parameter => !usedParameterNames.includes(parameter.value)
    );
  };

  // Initialize component data
  useEffect(() => {
    if (isOpen) {
      setExistingParameters(data.allParameters || []);
      loadParameterData();

      if (!Array.isArray(data.row) && data.row) {
        setIsEditing(true);
        setOriginalName(data.row.name || '');
        reset(data.row);

        // Populate the dataTypes array similar to Angular version
        if (data.row.name) {
          onParameterNameChange(data.row.name, 'fromEdit');
        }
      } else {
        setIsEditing(false);
        setOriginalName('');
        reset({ name: '', type: '', value: '' });
      }
    }
  }, [isOpen, data.row, data.allParameters, templateType, reset]);

  // Handle parameter name change (equivalent to onParameterNameChange in Angular)
  const onParameterNameChange = (selectedParameter: string, source: string) => {
    if (source !== 'fromEdit') {
      setValue('value', '');
    }

    const filteredParameter = parameterVariables.find(
      parameter => selectedParameter === parameter.value
    );

    if (filteredParameter) {
      setValue('type', filteredParameter.valueType);
    }
  };

  // Handle parameter type change (equivalent to onParameterTypeChange in Angular)
  useEffect(() => {
    if (parameterType && parameterType !== initialData.type && !isEditing) {
      setValue('value', '');
    }
  }, [parameterType, initialData.type, isEditing, setValue]);

  // Handle parameter name selection
  useEffect(() => {
    if (parameterName && parameterName !== initialData.name && !isEditing) {
      onParameterNameChange(parameterName, 'create');
    }

    // Trigger validation when name changes
    if (parameterName !== undefined) {
      trigger('name');
    }
  }, [parameterName, initialData.name, isEditing, trigger]);

  // Parameter value validation based on type
  const validateParameterValue = (value: any) => {
    if (!value && value !== 0) {
      return 'Please enter parameter value.';
    }

    switch (parameterType) {
      case 'Number':
        return isNaN(Number(value)) ? 'Please enter a valid number.' : true;
      case 'Boolean':
        const booleanValue = value.toString().toLowerCase();
        return ['true', 'false'].includes(booleanValue)
          ? true
          : "Please enter 'true' or 'false'.";
      case 'Date':
        return isNaN(new Date(value).getTime())
          ? 'Please enter a valid date.'
          : true;
      default:
        return true;
    }
  };

  // Form submission handler
  const onSubmit = (formData: any) => {
    // Handle date conversion similar to Angular
    if (formData.type === 'Date' && formData.value instanceof Date) {
      formData.value = formData.value.toISOString();
    }

    if (handlers?.handleIsModifiedChange) {
      handlers.handleIsModifiedChange(true);
    }

    // Create final form value similar to Angular version
    const formValue = {
      ...formData,
      type: formData.type, // Explicitly include type as in Angular
    };

    // Preserve _id if editing
    if (data.row?._id) {
      formValue._id = data.row._id;
    }

    onSave(formValue);
    onClose();
  };

  const handleDialogClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog
      open={isOpen}
      onClose={handleDialogClose}
      title={isEditing ? 'Edit Parameter' : 'Create Parameter'}
      minWidth="xl"
      maxWidth="xl"
      fullWidth={false}
    >
      <div className="modal-content px-8 py-5">
        <form
          className="integrationcontainer-wrap space-y-6"
          id="integration-parameter-form"
          onSubmit={handleSubmit(onSubmit)}
        >
          {/* Parameter Name */}
          <div className="input-container space-y-1">
            <div className="label-container">
              <label className="input-label block text-sm font-medium text-gray-700">
                Parameter Name <span className="text-red-500">*</span>
              </label>
            </div>
            <Controller
              name="name"
              control={control}
              rules={{
                required: 'Please select parameter name.',
                maxLength: {
                  value: 50,
                  message: 'Parameter name cannot exceed 50 characters.',
                },
                validate: validateName,
              }}
              render={({ field }) => (
                <FormControl fullWidth>
                  <Select
                    {...field}
                    value={field.value || ''}
                    id="parameter-name"
                    label=""
                    placeholder="Select Parameter Name"
                    options={getAvailableParameters()}
                    className="select-container w-full"
                    error={
                      touchedFields.name && errors.name
                        ? errors.name.message + ''
                        : ''
                    }
                    disabled={isEditing}
                  />
                </FormControl>
              )}
            />
          </div>

          {/* Parameter Type */}
          <div className="input-container space-y-1">
            <div className="label-container">
              <label className="input-label block text-sm font-medium text-gray-700">
                Parameter Type <span className="text-red-500">*</span>
              </label>
            </div>
            <Controller
              name="type"
              control={control}
              rules={{
                required: 'Please enter parameter type.',
                maxLength: {
                  value: 50,
                  message: 'Parameter type cannot exceed 50 characters.',
                },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="parameter-type"
                  label=""
                  fullWidth
                  placeholder="Parameter Type"
                  errorMessage={
                    touchedFields.type && errors.type
                      ? errors.type.message + ''
                      : ''
                  }
                  error={!!(touchedFields.type && errors.type)}
                  disabled={true} // Read-only like in Angular
                  InputProps={{
                    readOnly: true,
                  }}
                />
              )}
            />
          </div>

          {/* Parameter Value - Non-Date */}
          {parameterType !== 'Date' && (
            <div className="input-container space-y-1">
              <div className="label-container">
                <label className="input-label block text-sm font-medium text-gray-700">
                  Parameter Value <span className="text-red-500">*</span>
                </label>
              </div>
              <Controller
                name="value"
                control={control}
                rules={{
                  required: 'Please enter parameter value.',
                  maxLength: {
                    value: 50,
                    message: 'Parameter value cannot exceed 50 characters.',
                  },
                  validate: validateParameterValue,
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    id="parameter-value"
                    label=""
                    fullWidth
                    placeholder="Enter Parameter Value"
                    errorMessage={
                      touchedFields.value && errors.value
                        ? errors.value.message + ''
                        : ''
                    }
                    error={!!(touchedFields.value && errors.value)}
                  />
                )}
              />
            </div>
          )}

          {/* Parameter Value - Date */}
          {parameterType === 'Date' && (
            <div className="input-container space-y-1">
              <div className="label-container">
                <label className="input-label block text-sm font-medium text-gray-700">
                  Parameter Value <span className="text-red-500">*</span>
                </label>
              </div>
              <Controller
                name="value"
                control={control}
                rules={{
                  required: 'Please enter parameter value.',
                  validate: validateParameterValue,
                }}
                render={({ field: { onChange, value } }) => (
                  <div className="relative w-full">
                    <DateTimePicker
                      value={value ? new Date(value) : null}
                      onChange={(date: Date | null) => {
                        if (date) {
                          onChange(date.toISOString());
                        } else {
                          onChange('');
                        }
                      }}
                      className='!max-w-full'
                      error={!!(errors?.value?.message)}
                      errorMessage={errors?.value?.message}
                    />
                  </div>
                )}
              />
            </div>
          )}
        </form>
      </div>

      {/* Dialog Actions */}
      <div className="modal-buttons dialog-actions flex justify-end gap-4 px-8 pb-6">
        <div className="right-elements flex gap-3">
          <Button
            variant="outlined"
            type="button"
            onClick={handleDialogClose}
            className="btn outline-btn"
          >
            Cancel
          </Button>
          <Button
            variant="filled"
            type="submit"
            form="integration-parameter-form"
            disabled={!isValid}
            className={`btn primary-btn ${
              !isValid ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            Ok
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default CreateEditIntegrationParameter;
