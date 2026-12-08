import React, { useState, useEffect } from 'react';
import { FormControl, FormHelperText } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { Button, Dialog, Select, TextField } from '@lm-org/rds';
import { useUtils } from '@/services/utils/useUtils';

export interface AlertData {
  name: string;
  type: string;
  email: string;
  _id?: string; // Add _id for editing existing alerts
}

interface CreateEditAlertProps {
  isOpen: boolean;
  onClose: () => void;
  data: {
    row: any;
    handlers: any;
    allAlerts: any[];
  };
  onSave: (result: AlertData) => void;
}

const CreateEditAlert: React.FC<CreateEditAlertProps> = ({
  isOpen,
  onClose,
  data,
  onSave,
}) => {
  const { handlers } = data;
  const [originalName, setOriginalName] = useState('');
  const { duplicateNameValidator } = useUtils();

  // Initialize form data from row or create new
  const initialData =
    !Array.isArray(data.row) && data.row
      ? { ...data.row }
      : { name: '', type: '', email: '' };

  // Setup form with react-hook-form
  const {
    control,
    handleSubmit,
    formState: { errors, isValid, touchedFields },
    reset,
    trigger,
    watch,
  } = useForm<AlertData>({
    defaultValues: initialData,
    mode: 'onTouched', // Validate on change
  });

  // Watch name field for validation updates (equivalent to onNameChange in Angular)
  const watchedName = watch('name');

  // Email pattern validation (fixed regex from Angular version)
  const emailPattern =
    /^([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4})(,\s*[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4})*$/i;

  // Reset form when data changes
  useEffect(() => {
    if (isOpen) {
      const formData =
        !Array.isArray(data.row) && data.row
          ? { ...data.row }
          : { name: '', type: '', email: '' };

      setOriginalName(formData.name || '');
      reset(formData);
    }
  }, [isOpen, data.row, reset]);

  // Trigger validation when name changes (equivalent to onNameChange)
  useEffect(() => {
    if (watchedName !== undefined) {
      trigger('name');
    }
  }, [watchedName, trigger]);

  // Form submission handler
  const onSubmit = (formData: AlertData) => {
    // Preserve the _id if we're editing
    if (initialData._id) {
      formData._id = initialData._id;

      // Mark as modified only when editing an existing alert
      if (handlers && handlers.handleIsModifiedChange) {
        handlers.handleIsModifiedChange(true);
      }
    }

    onSave(formData);
    onClose(); // Close dialog after saving
  };

  // Handle dialog close
  const handleClose = () => {
    reset(); // Reset form on close
    onClose();
  };

  // Create validator for alert name using the utility function
  const validateName = (name: string) => {
    const validator = duplicateNameValidator(
      originalName,
      data.allAlerts || []
    );
    const result = validator(name);
    return result.isValid ? true : result.error;
  };

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      title={initialData._id ? 'Edit Alert' : 'Create Alert'}
      maxWidth="xl"
      minWidth='xl'
      width="xl"
    >
      {/* Dialog Content */}
      <div className="modal-content px-8 py-5">
        <form
          id="alert-form"
          className="integrationcontainer-wrap space-y-6"
          onSubmit={handleSubmit(onSubmit)}
        >
          {/* Alert Name */}
          <div className="input-container space-y-1">
            <div className="label-container">
              <label
                className="input-label block text-sm font-medium text-gray-700 ml-0"
                htmlFor="alertName"
              >
                Alert Name <span className="text-red-500">*</span>
              </label>
            </div>
            <Controller
              name="name"
              control={control}
              rules={{
                required: 'Please enter alert name.',
                maxLength: {
                  value: 50,
                  message: 'Alert name can not exceed 50 characters length.',
                },
                validate: validateName,
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="alertName"
                  label=""
                  className="max-w-full"
                  placeholder="Enter Alert Name"
                  errorMessage={
                    touchedFields.name && errors.name
                      ? errors.name.message + ''
                      : ''
                  }
                  error={!!(touchedFields.name && errors.name)}
                />
              )}
            />
          </div>

          {/* Alert Type */}
          <div className="input-container space-y-1">
            <div className="label-container">
              <label className="input-label block text-sm font-medium text-gray-700 ml-0">
                Alert Type <span className="text-red-500">*</span>
              </label>
            </div>
            <Controller
              name="type"
              control={control}
              rules={{
                required: 'Please select alert type.',
                maxLength: {
                  value: 50,
                  message: 'Alert type cannot exceed 50 characters length.',
                },
              }}
              render={({ field }) => (
                <FormControl fullWidth>
                  <Select
                    {...field}
                    value={field.value || ''}
                    id="alert-type"
                    label=""
                    placeholder="Select Alert Type"
                    options={handlers?.getEnumsByType?.('AlertType') || []}
                    className="!max-w-full"
                  error={
                    touchedFields.type && errors.type
                      ? errors.type.message + ''
                      : ''
                  }
                  />
                  {/* {errors.type && (
                    <FormHelperText>{errors.type.message}</FormHelperText>
                  )} */}
                </FormControl>
              )}
            />
          </div>

          {/* Notification Email Address */}
          <div className="input-container space-y-1">
            <div className="label-container">
              <label className="input-label block text-sm font-medium text-gray-700">
                Notification Email Address{' '}
                <span className="text-red-500">*</span>
              </label>
            </div>
            <Controller
              name="email"
              control={control}
              rules={{
                required: 'Please enter notification email address.',
                pattern: {
                  value: emailPattern,
                  message: 'Please enter valid email.',
                },
                maxLength: {
                  value: 500,
                  message: 'Email cannot exceed 500 characters length.',
                },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="notification-email"
                  label=""
                  fullWidth
                  placeholder="Enter notification email address"
                  errorMessage={errors.email ? errors.email.message + '' : ''}
                  error={!!errors.email}
                  helperText={errors.email?.message}
                />
              )}
            />
          </div>
        </form>
      </div>

      {/* Dialog Actions */}
      <div className="modal-buttons dialog-actions flex justify-end gap-4 px-8 pb-6">
        <div className="right-elements flex gap-3">
          <Button
            variant="outlined"
            type="button"
            onClick={handleClose}
            className="btn outline-btn"
          >
            Cancel
          </Button>
          <Button
            variant="filled"
            type="submit"
            form="alert-form"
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

export default CreateEditAlert;
