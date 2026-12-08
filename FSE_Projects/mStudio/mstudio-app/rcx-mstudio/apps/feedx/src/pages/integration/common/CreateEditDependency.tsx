import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Button, Dialog, TextField, Select } from '@lm-org/rds';
import { DropDownWithSearch } from '@/components/common';
import { FormControl, FormHelperText } from '@mui/material';
import { useUtils } from '@/services/utils/useUtils';

interface Dependency {
  name: string;
  type: string;
  list: string[]; // Array of integration IDs
  _id?: string; // Add _id for editing existing dependencies
}

interface Integration {
  id: string;
  name: string;
  [key: string]: any; // Allow additional properties
}

interface HandlerFunctions {
  edit?: (row: Dependency) => void;
  delete?: (row: Dependency, rowNum: number) => void;
  getEnumsByType?: (type: string) => { label: string; value: string }[];
  handleIsModifiedChange?: (modified: boolean) => void;
}

interface CreateEditDependencyProps {
  open: boolean;
  onClose: (data: Dependency | null) => void;
  data: {
    row: Dependency | null;
    handlers: HandlerFunctions;
    integrations: Integration[];
    allDependencies: Dependency[]; // Added for duplicate validation
  };
}

const CreateEditDependency: React.FC<CreateEditDependencyProps> = ({
  open,
  onClose,
  data,
}) => {
  const { duplicateNameValidator } = useUtils();

  const [dependencyTypes, setDependencyTypes] = useState<
    { label: string; value: string }[]
  >([]);
  const [handlers, setHandlers] = useState<HandlerFunctions | null>(null);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [originalName, setOriginalName] = useState('');
  const [newDependency, setNewDependency] = useState<{
    name: string;
    type: string;
    list: string[];
  }>({
    name: '',
    type: '',
    list: [],
  });
  const [selectedDependencies, setSelectedDependencies] = useState([]);

  // Initialize form data from row or create new
  const getInitialData = (): Dependency => {
    if (data.row) {
      return { ...data.row };
    }
    return { name: '', type: '', list: [] };
  };

  // Setup form with react-hook-form
  const {
    control,
    handleSubmit,
    formState: { errors, isValid, touchedFields },
    setValue,
    watch,
    reset,
    trigger,
  } = useForm<Dependency>({
    defaultValues: getInitialData(),
    mode: 'onTouched',
  });

  // Watch name field for validation updates
  const watchedName = watch('name');

  // Create validator for dependency name using the utility function
  const validateName = (name: string) => {
    const validator = duplicateNameValidator(
      originalName,
      data.allDependencies || []
    );
    const result = validator(name);
    return result.isValid ? true : result.error;
  };

  // Initialize component data
  useEffect(() => {
    if (open && data) {
      setHandlers(data.handlers);
      setIntegrations(data.integrations || []);

      // Get dependency types
      if (data.handlers?.getEnumsByType) {
        setDependencyTypes(
          data.handlers.getEnumsByType('DependencyType') || []
        );
      }

      // Setup form data
      if (data.row) {
        setIsEditing(true);
        setOriginalName(data.row.name || '');

        // Process the list similar to Angular version
        const processedList: Integration[] = [];
        // if (data.row.list && data.row.list.length) {
        //   processedList = data.integrations
        //     .filter(integration => data.row!.list.includes(integration.id))
        //     .slice();
        // }

        const formData = {
          name: data.row.name || '',
          type: data.row.type || '',
          list: data.row.list || [],
        };

        setNewDependency({
          name: data.row.name || '',
          type: data.row.type || '',
          list: data.row.list || [],
        });

        reset(formData);
      } else {
        setIsEditing(false);
        setOriginalName('');
        setNewDependency({
          name: '',
          type: '',
          list: [],
        });
        reset({ name: '', type: '', list: [] });
      }
    }
  }, [open, data, reset]);

  // Trigger validation when name changes
  useEffect(() => {
    if (watchedName !== undefined) {
      setNewDependency(prev => ({ ...prev, name: watchedName }));
      trigger('name');
    }
  }, [watchedName, trigger]);

  // Handle integration dependencies change
  const handleIntegrationChange = (event: any) => {
    const selectedIntegrations = event || [];
    const integrationIds = selectedIntegrations.map(
      (integration: any) => integration.id
    );
    setSelectedDependencies(event);
    setNewDependency(prev => ({
      ...prev,
      list: selectedIntegrations,
    }));

    setValue('list', integrationIds, { shouldValidate: true });
  };

  // Handle dependency type change
  const handleTypeChange = (type: any) => {
    setNewDependency(prev => ({ ...prev, type }));
  };

  // Handle dependency name change
  const handleNameChange = (name: string) => {
    setNewDependency(prev => ({ ...prev, name }));
  };

  // Form submission handler
  const onSubmit = (formData: Dependency) => {
    if (handlers?.handleIsModifiedChange) {
      handlers.handleIsModifiedChange(true);
    }

    // Create the edited dependency similar to Angular version
    const editedDependency: Dependency = {
      name: newDependency.name,
      type: newDependency.type,
      list: newDependency.list,
    };

    // Preserve the _id if we're editing
    if (data.row?._id) {
      editedDependency._id = data.row._id;
    }

    onClose(editedDependency);
  };

  const handleCancel = () => {
    reset();
    onClose(null);
  };

  if (!open) return null;

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      title={isEditing ? 'Edit Dependency' : 'Create Dependency'}
      minWidth="xl"
      maxWidth="xl"
      fullWidth={false}
    >
      {/* Dialog Content */}
      <div className="modal-content px-8 py-5">
        <form
          id="dependency-form"
          className="integrationcontainer-wrap space-y-6"
          onSubmit={handleSubmit(onSubmit)}
        >
          {/* Dependency Name */}
          <div className="input-container space-y-1">
            <div className="label-container">
              <label
                className="input-label block text-sm font-medium text-gray-700"
                htmlFor="dependencyName"
              >
                Dependency Name <span className="text-red-500">*</span>
              </label>
            </div>
            <Controller
              name="name"
              control={control}
              rules={{
                required: 'Please enter dependency name.',
                maxLength: {
                  value: 50,
                  message:
                    'Dependency name can not exceed 50 characters length',
                },
                validate: validateName,
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  id="dependencyName"
                  label=""
                  fullWidth
                  placeholder="Enter Dependency Name"
                  errorMessage={
                    touchedFields.name && errors.name
                      ? errors.name.message + ''
                      : ''
                  }
                  error={!!(touchedFields.name && errors.name)}
                  onChange={e => {
                    field.onChange(e);
                    handleNameChange(e.target.value);
                  }}
                />
              )}
            />
          </div>

          {/* Dependency Type */}
          <div className="input-container space-y-1">
            <div className="label-container">
              <label className="input-label block text-sm font-medium text-gray-700">
                Dependency Type <span className="text-red-500">*</span>
              </label>
            </div>
            <Controller
              name="type"
              control={control}
              rules={{
                required: 'Please select dependency type.',
                maxLength: {
                  value: 50,
                  message:
                    'Dependency type can not exceed 50 characters length',
                },
              }}
              render={({ field }) => (
                <FormControl fullWidth>
                  <Select
                    {...field}
                    value={field.value || ''}
                    id="dependencyType"
                    label=""
                    placeholder="Select Dependency type"
                    options={dependencyTypes}
                    className="select-container w-full"
                    error={errors.type ? errors.type + '' : ''}
                    onChange={value => {
                      field.onChange(value);
                      handleTypeChange(value);
                    }}
                  />
                  {errors.type && (
                    <FormHelperText>{errors.type.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />
          </div>

          {/* Integration Dependencies */}
          <div className="input-container space-y-1">
            <div className="label-container">
              <label className="input-label block text-sm font-medium text-gray-700">
                Integration Dependencies
              </label>
            </div>
            {/* <DropDownWithSearch
              placeHolder="Search by Integration"
              placeHolderSearchBox="Search by Integration"
              selectBoxOptions={integrations}
              selectedValue={newDependency.list.slice()} // Use slice() similar to Angular
              multiple={true}
              onValueChange={handleIntegrationChange}
            /> */}
            <Select
              id="integration-search"
              label=""
              multiple
              searchable
              placeholder="Search by Integration"
              options={(integrations || []).map((option: any) => ({
                value: option.id ? option['id'] : '',
                label: option.name ? option['name'] : '',
              }))}
              value={selectedDependencies}
              onChange={(value: any) => {
                handleIntegrationChange(value);
              }}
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
            onClick={handleCancel}
            className="btn outline-btn"
          >
            Cancel
          </Button>
          <Button
            variant="filled"
            type="submit"
            form="dependency-form"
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

export default CreateEditDependency;
