import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Button, Dialog, TextField, Select } from '@lm-org/rds';
import { FormControl, FormHelperText } from '@mui/material';

// TypeScript interfaces
interface ErrorCodeMapping {
  rcxErrorCode: string;
  errorCodeDes?: string;
  mappedErrorCode: string;
  mappedErrorDescription: string;
}

interface ErrorCode {
  value: string;
  desc: string;
  label?: string;
}

interface HandlerFunctions {
  getEnumsByType: (type: string) => ErrorCode[];
  handleIsModifiedChange?: (modified: boolean) => void;
}

interface CreateEditErrorCodeMappingProps {
  open: boolean;
  onClose: (data: ErrorCodeMapping | null) => void;
  data: {
    row: ErrorCodeMapping | null;
    handlers: HandlerFunctions;
    errorCodes: ErrorCode[];
  };
}

const CreateEditErrorCodeMapping: React.FC<CreateEditErrorCodeMappingProps> = ({
  open,
  onClose,
  data,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [errorCodes, setErrorCodes] = useState<ErrorCode[]>([]);
  const [handlers, setHandlers] = useState<HandlerFunctions | null>(null);

  // Initialize form data from row or create new
  const initialData = data.row
    ? {
        rcxErrorCode: data.row.rcxErrorCode || '',
        errorCodeDes: data.row.errorCodeDes || '',
        mappedErrorCode: data.row.mappedErrorCode || '',
        mappedErrorDescription: data.row.mappedErrorDescription || '',
      }
    : {
        rcxErrorCode: '',
        errorCodeDes: '',
        mappedErrorCode: '',
        mappedErrorDescription: '',
      };

  // Setup form with react-hook-form
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isValid },
    watch,
  } = useForm<ErrorCodeMapping>({
    defaultValues: initialData,
    mode: 'onChange', // Validate on change
  });

  // Watch rcxErrorCode for description update
  const watchedRcxErrorCode = watch('rcxErrorCode');

  useEffect(() => {
    if (data) {
      setHandlers(data.handlers);
      setErrorCodes(data.errorCodes || []);

      if (data.row && !Array.isArray(data.row)) {
        setIsEditing(true);
        setValue('rcxErrorCode', data.row.rcxErrorCode || '');
        setValue('errorCodeDes', data.row.errorCodeDes || '');
        setValue('mappedErrorCode', data.row.mappedErrorCode || '');
        setValue(
          'mappedErrorDescription',
          data.row.mappedErrorDescription || ''
        );
      } else {
        setIsEditing(false);
        setValue('rcxErrorCode', '');
        setValue('errorCodeDes', '');
        setValue('mappedErrorCode', '');
        setValue('mappedErrorDescription', '');
      }
    }
  }, [data, setValue]);

  // Update error description when rcxErrorCode changes
  useEffect(() => {
    if (watchedRcxErrorCode) {
      const errCode = errorCodes.find(
        x => x.value.toString() === watchedRcxErrorCode
      );
      if (errCode) {
        setValue('errorCodeDes', errCode.desc || 'Description');
      }
    }
  }, [watchedRcxErrorCode, errorCodes, setValue]);

  const handleCancel = () => {
    onClose(null);
  };

  const onSubmit = (formData: ErrorCodeMapping) => {
    if (handlers?.handleIsModifiedChange) {
      handlers.handleIsModifiedChange(true);
    }
    onClose(formData);
  };

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      title={
        isEditing ? 'Edit Error Code Mapping' : 'Create Error Code Mapping'
      }
      minWidth="xl"
      maxWidth="xl"
      fullWidth={false}
      // className={{ paper: 'rounded-lg' }}
    >
      {/* Dialog Content */}
      <div className="dialog-content px-8 py-5">
        <form id="error-code-mapping-form" className="space-y-6">
          {/* RCX Error Code */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              RCX Error Code <span className="text-red-500">*</span>
            </label>
            <Controller
              name="rcxErrorCode"
              control={control}
              rules={{
                required: 'Please select error code.',
              }}
              render={({ field }) => (
                <FormControl
                  fullWidth
                  error={!!errors.rcxErrorCode}
                  size="small"
                >
                  <Select
                    {...field}
                    value={field.value || ''}
                    id="rcx-error-code"
                    label=""
                    placeholder="Select Error Code"
                    options={errorCodes.map(code => ({
                      value: code.value,
                      label: code.label || code.value,
                    }))}
                    className="w-[100%]"
                    disabled={isEditing}
                  />
                  {errors.rcxErrorCode && (
                    <FormHelperText>
                      {errors.rcxErrorCode.message as string}
                    </FormHelperText>
                  )}
                </FormControl>
              )}
            />
          </div>

          {/* Error Description */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              Error Description
            </label>
            <Controller
              name="errorCodeDes"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="error-code-description"
                  label=""
                  fullWidth
                  disabled={true}
                  size="small"
                />
              )}
            />
          </div>

          {/* Mapped Error Code */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              Mapped Error Code <span className="text-red-500">*</span>
            </label>
            <Controller
              name="mappedErrorCode"
              control={control}
              rules={{
                required: 'Please enter mapped error code.',
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="mapped-error-code"
                  label=""
                  fullWidth
                  placeholder="Enter Mapped Error Code"
                  errorMessage={
                    errors.mappedErrorCode
                      ? (errors.mappedErrorCode.message as string)
                      : ''
                  }
                  error={!!errors.mappedErrorCode}
                  size="small"
                />
              )}
            />
          </div>

          {/* Mapped Error Description */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              Mapped Error Description
            </label>
            <Controller
              name="mappedErrorDescription"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="mapped-error-description"
                  label=""
                  fullWidth
                  placeholder="Enter Mapped Error Description"
                  size="small"
                />
              )}
            />
          </div>
        </form>
      </div>

      {/* Dialog Actions */}
      <div className="dialog-actions flex justify-end gap-4">
        <Button variant="outlined" type="button" onClick={handleCancel}>
          Cancel
        </Button>
        <Button
          variant="filled"
          type="button"
          onClick={handleSubmit(onSubmit)}
          disabled={!isValid}
          className={`${!isValid ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isEditing ? 'Update' : 'Create'}
        </Button>
      </div>
    </Dialog>
  );
};

export default CreateEditErrorCodeMapping;
