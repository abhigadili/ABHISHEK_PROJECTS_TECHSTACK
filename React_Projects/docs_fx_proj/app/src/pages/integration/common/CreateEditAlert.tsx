import React, { useState, useEffect } from 'react';
import { 
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  Select,
  MenuItem,
  FormHelperText,
  IconButton
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useForm, Controller } from 'react-hook-form';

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
  };
  onSave: (result: AlertData) => void;
}

const CreateEditAlert: React.FC<CreateEditAlertProps> = ({
  isOpen,
  onClose,
  data,
  onSave
}) => {
  const { handlers } = data;
  
  // Initialize form data from row or create new
  const initialData = !Array.isArray(data.row) && data.row 
    ? { ...data.row } 
    : { name: '', type: '', email: '' };
    
  // console.log('Initial data for alert:', initialData);
  
  // Setup form with react-hook-form
  const { control, handleSubmit, formState: { errors, isValid }, reset } = useForm<AlertData>({
    defaultValues: initialData,
    mode: 'onChange' // Validate on change
  });
  
  // Reset form when data changes
  useEffect(() => {
    if (isOpen) {
      const formData = !Array.isArray(data.row) && data.row 
        ? { ...data.row } 
        : { name: '', type: '', email: '' };
      
      reset(formData);
    }
  }, [isOpen, data.row, reset]);

  // Form submission handler
  const onSubmit = (formData: AlertData) => {
    // console.log('Submitting alert data:', formData);
    
    // Preserve the _id if we're editing
    if (initialData._id) {
      formData._id = initialData._id;
    }
    
    // Mark as modified and save
    if (handlers && handlers.handleIsModifiedChange) {
      handlers.handleIsModifiedChange(true);
    }
    
    onSave(formData);
  };

  return (
    <Dialog 
      open={isOpen}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      classes={{ paper: 'rounded-lg' }}
    >
      {/* Dialog Title */}
      <DialogTitle className="flex justify-between items-center px-8 pt-8 pb-0">
        <span className="text-lg font-medium">
          {initialData._id ? 'Edit Alert' : 'Create Alert'}
        </span>
        <IconButton onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      {/* Dialog Content */}
      <DialogContent className="px-8 py-5">
        <form id="alert-form" className="space-y-6 mt-6">
          {/* Alert Name */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              Alert Name <span className="text-red-500">*</span>
            </label>
            <Controller
              name="name"
              control={control}
              rules={{ 
                required: "Please enter alert name.",
                maxLength: { 
                  value: 50, 
                  message: "Alert name cannot exceed 50 characters length."
                }
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  placeholder="Enter Alert Name"
                  variant="outlined"
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  size="small"
                />
              )}
            />
          </div>

          {/* Alert Type */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              Alert Type <span className="text-red-500">*</span>
            </label>
            <Controller
              name="type"
              control={control}
              rules={{ 
                required: "Please select alert type.",
              }}
              render={({ field }) => (
                <FormControl 
                  fullWidth 
                  error={!!errors.type}
                  size="small"
                >
                  <Select
                    {...field}
                    displayEmpty
                    variant="outlined"
                    placeholder="Select Alert Type"
                    className="text-gray-900"
                  >
                    <MenuItem value="" disabled>
                      <span className="text-gray-500">Select Alert Type</span>
                    </MenuItem>
                    {handlers && handlers.getEnumsByType && handlers.getEnumsByType('AlertType')?.map((option: any) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.type && (
                    <FormHelperText>{errors.type.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />
          </div>

          {/* Notification Email Address */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              Notification Email Address <span className="text-red-500">*</span>
            </label>
            <Controller
              name="email"
              control={control}
              rules={{ 
                required: "Please enter notification email address.",
                pattern: {
                  value: /^[a-z0-9._%+-]+@[a-z0-9.-]+(\.[a-z]{2,4})(,[a-z0-9._%+-]+@[a-z0-9.-]+(\.[a-z]{2,4}))*$/,
                  message: "Please enter valid email."
                },
                maxLength: { 
                  value: 500, 
                  message: "Email cannot exceed 500 characters length."
                }
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  placeholder="Enter notification email address"
                  variant="outlined"
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  size="small"
                />
              )}
            />
          </div>
        </form>
      </DialogContent>

      {/* Dialog Actions */}
      <DialogActions className="px-8 pb-8 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 h-10"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit(onSubmit)}
          disabled={!isValid}
          className={`ml-3 px-4 py-2 text-sm font-medium text-white bg-blue-700 border border-transparent rounded-md shadow-sm hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 h-10 ${!isValid ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          Ok
        </button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateEditAlert;