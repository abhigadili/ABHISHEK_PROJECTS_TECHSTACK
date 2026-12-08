import React, { useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import CloseIcon from '@mui/icons-material/Close';
import { useForm, Controller } from 'react-hook-form';

interface CreateEditIntegrationParameterProps {
  isOpen: boolean;
  onClose: () => void;
  data: {
    row: any;
    handlers: any;
  };
  onSave: (result: any) => void;
}

const CreateEditIntegrationParameter: React.FC<CreateEditIntegrationParameterProps> = ({
  isOpen,
  onClose,
  data,
  onSave
}) => {
  const { handlers } = data;
  const initialData = !Array.isArray(data.row)
    ? { ...data.row }
    : { name: '', type: '', value: '' };

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid }
  } = useForm({
    defaultValues: initialData,
    mode: 'onChange'
  });

  const parameterType = watch('type');

  useEffect(() => {
    if (parameterType === 'Date') {
      const currentValue = watch('value');
      if (!currentValue || isNaN(new Date(currentValue).getTime())) {
        setValue('value', new Date().toISOString());
      }
    }
  }, [parameterType]);

  const validateParameterValue = (value: any, type: string) => {
    if (value === undefined || value === null || value === '') {
      return "Please enter parameter value.";
    }

    switch (type) {
      case 'Number':
        return isNaN(Number(value)) ? "Please enter a valid number." : true;
      case 'Boolean':
        return ['true', 'false'].includes(value.toLowerCase()) ? true : "Please enter 'true' or 'false'.";
      case 'Date':
        return isNaN(new Date(value).getTime()) ? "Please enter a valid date." : true;
      default:
        return true;
    }
  };

  const onSubmit = (formData: any) => {
    if (formData.type === 'Date' && formData.value instanceof Date) {
      formData.value = formData.value.toISOString();
    }

    if (handlers?.handleIsModifiedChange) {
      handlers.handleIsModifiedChange(true);
    }

    onSave(formData);
  };

  return (
    <Dialog open={isOpen} onClose={onClose} maxWidth="sm" fullWidth>
      <div className="p-6">
        <div className="flex justify-between items-center">
          <DialogTitle className="p-0 text-lg font-medium">
            Create/Edit Parameter
          </DialogTitle>
          <button className="text-gray-400 hover:text-gray-500" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <DialogContent className="px-0 py-5">
          <form className="space-y-6" id="integration-parameter-form">
            {/* Name Field */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Parameter Name <span className="text-red-500">*</span>
              </label>
              <Controller
                name="name"
                control={control}
                rules={{
                  required: "Please enter parameter name.",
                  maxLength: { value: 50, message: "Parameter name cannot exceed 50 characters." }
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    placeholder="Enter Parameter Name"
                    variant="outlined"
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    size="small"
                  />
                )}
              />
            </div>

            {/* Type Field */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Parameter Type <span className="text-red-500">*</span>
              </label>
              <Controller
                name="type"
                control={control}
                rules={{ required: "Please select parameter type." }}
                render={({ field }) => (
                  <FormControl fullWidth variant="outlined" size="small" error={!!errors.type}>
                    <Select {...field} displayEmpty>
                      <MenuItem value="" disabled>
                        <span className="text-gray-400">Select Parameter Type</span>
                      </MenuItem>
                      {handlers?.getEnumsByType('DataType')?.map((option: any) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.type && <FormHelperText>{errors.type.message}</FormHelperText>}
                  </FormControl>
                )}
              />
            </div>

            {/* Value Field */}
            {parameterType !== 'Date' ? (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Parameter Value <span className="text-red-500">*</span>
                </label>
                <Controller
                  name="value"
                  control={control}
                  rules={{
                    required: "Please enter parameter value.",
                    validate: (value) => validateParameterValue(value, parameterType)
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      placeholder="Enter Parameter Value"
                      variant="outlined"
                      error={!!errors.value}
                      helperText={errors.value?.message}
                      size="small"
                    />
                  )}
                />
              </div>
            ) : (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Parameter Value <span className="text-red-500">*</span>
                </label>
                <Controller
                  name="value"
                  control={control}
                  rules={{
                    required: "Please enter parameter value.",
                    validate: (value) => {
                      if (!value) return "Please enter parameter value.";
                      if (isNaN(new Date(value).getTime())) return "Please enter a valid date.";
                      return true;
                    }
                  }}
                  render={({ field: { ref, onChange, ...fieldProps } }) => (
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <DateTimePicker
                        {...fieldProps}
                        label="Enter Date"
                        onChange={(newValue) => onChange(newValue)}
                        slotProps={{
                          textField: {
                            variant: "outlined",
                            fullWidth: true,
                            error: !!errors.value,
                            helperText: errors.value?.message,
                            size: "small"
                          }
                        }}
                        format="MMM dd, yyyy hh:mm aa"
                      />
                    </LocalizationProvider>
                  )}
                />
              </div>
            )}
          </form>
        </DialogContent>

        <DialogActions className="px-0 py-4 flex justify-end">
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit(onSubmit)}
            disabled={!isValid}
            className="bg-[#0b4a87] hover:bg-[#093a6b] text-white disabled:opacity-50"
          >
            Ok
          </Button>
        </DialogActions>
      </div>
    </Dialog>
  );
};

export default CreateEditIntegrationParameter;
