import React, { useState, useEffect, ChangeEvent, FocusEvent } from 'react';
import { FiX } from 'react-icons/fi';

interface Dependency {
  name: string;
  type: string;
  list: string[];
}

interface Integration {
  id: string;
  name: string;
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
  };
}

const CreateEditDependency: React.FC<CreateEditDependencyProps> = ({
  open,
  onClose,
  data,
}) => {
  const [formData, setFormData] = useState<Dependency>({
    name: '',
    type: '',
    list: [],
  });

  const [errors, setErrors] = useState<Record<keyof Dependency, string | null>>({
    name: null,
    type: null,
    list: null,
  });

  const [touched, setTouched] = useState<Record<keyof Dependency, boolean>>({
    name: false,
    type: false,
    list: false,
  });

  const [dependencyTypes, setDependencyTypes] = useState<{ label: string; value: string }[]>([]);
  const [handlers, setHandlers] = useState<HandlerFunctions | null>(null);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (data) {
      setHandlers(data.handlers);
      setIntegrations(data.integrations || []);

      if (data.handlers?.getEnumsByType) {
        setDependencyTypes(data.handlers.getEnumsByType('DependencyType') || []);
      }

      if (data.row) {
        setIsEditing(true);
        setFormData({
          name: data.row.name || '',
          type: data.row.type || '',
          list: Array.isArray(data.row.list) ? [...data.row.list] : [],
        });
      } else {
        setIsEditing(false);
        setFormData({ name: '', type: '', list: [] });
      }
    }
  }, [data]);

  const validateField = (name: keyof Dependency, value: string | string[]): string | null => {
    if (name === 'name' && !value) return 'Please enter dependency name.';
    if (name === 'type' && !value) return 'Please select dependency type.';
    if (name === 'list' && (!Array.isArray(value) || value.length === 0))
      return 'Please select at least one integration.';
    return null;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, options } = e.target as HTMLSelectElement;
    const fieldName = name as keyof Dependency;

    let fieldValue: string | string[] = value;

    if (fieldName === 'list') {
      const selected: string[] = [];
      for (let i = 0; i < options.length; i++) {
        if (options[i].selected) selected.push(options[i].value);
      }
      fieldValue = selected;
    }

    setFormData((prev) => ({
      ...prev,
      [fieldName]: fieldValue,
    }));

    setErrors((prev) => ({
      ...prev,
      [fieldName]: validateField(fieldName, fieldValue),
    }));

    setTouched((prev) => ({
      ...prev,
      [fieldName]: true,
    }));
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const fieldName = name as keyof Dependency;

    const valueToValidate = fieldName === 'list' ? formData.list : value;

    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    setErrors((prev) => ({ ...prev, [fieldName]: validateField(fieldName, valueToValidate) }));
  };

  const isFormValid = () => {
    return (
      !errors.name &&
      !errors.type &&
      !errors.list &&
      !!formData.name &&
      !!formData.type &&
      formData.list.length > 0
    );
  };

  const onSave = () => {
    if (handlers?.handleIsModifiedChange) {
      handlers.handleIsModifiedChange(true);
    }
    onClose(formData);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-[720px] max-w-full">
        {/* Header */}
        <div className="flex justify-between items-center px-8 pt-6 pb-4">
          <h2 className="text-lg font-medium text-gray-900">
            {isEditing ? 'Edit Dependency' : 'Create Dependency'}
          </h2>
          <button onClick={() => onClose(null)} className="text-gray-400 hover:text-gray-500 focus:outline-none">
            <FiX className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="px-8 pt-5">
          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Dependency Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter Dependency Name"
                className={`block w-full px-3 py-2 border ${
                  errors.name && touched.name ? 'border-red-500' : 'border-gray-300'
                } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
              />
              {errors.name && touched.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name}</p>
              )}
            </div>

            {/* Type */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Dependency Type *
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`block w-full px-3 py-2 border ${
                  errors.type && touched.type ? 'border-red-500' : 'border-gray-300'
                } bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
              >
                <option value="">Select Dependency Type</option>
                {dependencyTypes.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.type && touched.type && (
                <p className="mt-1 text-sm text-red-600">{errors.type}</p>
              )}
            </div>

            {/* List */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Integrations *
              </label>
              <select
                name="list"
                multiple
                value={formData.list}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`block w-full px-3 py-2 border ${
                  errors.list && touched.list ? 'border-red-500' : 'border-gray-300'
                } bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm h-32`}
              >
                {integrations.map((integration) => (
                  <option key={integration.id} value={integration.id}>
                    {integration.name}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-500">Hold Ctrl/Cmd to select multiple items</p>
              {errors.list && touched.list && (
                <p className="mt-1 text-sm text-red-600">{errors.list}</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-8 py-6 space-x-3">
          <button
            onClick={() => onClose(null)}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            disabled={!isFormValid()}
            className={`px-4 py-2 rounded-md text-sm font-medium text-white ${
              isFormValid()
                ? 'bg-[#0b4a87] hover:bg-[#093a6b] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                : 'bg-blue-300 cursor-not-allowed'
            }`}
          >
            {isEditing ? 'Update' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateEditDependency;
