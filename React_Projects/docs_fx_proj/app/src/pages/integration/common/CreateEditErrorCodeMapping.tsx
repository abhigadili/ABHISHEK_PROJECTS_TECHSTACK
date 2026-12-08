import React, { useState, useEffect, ChangeEvent, FocusEvent } from 'react';
import { FiX } from 'react-icons/fi';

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
  data
}) => {
  const [formData, setFormData] = useState<ErrorCodeMapping>({
    rcxErrorCode: '',
    errorCodeDes: '',
    mappedErrorCode: '',
    mappedErrorDescription: '',
  });
  
  const [errors, setErrors] = useState<Record<keyof ErrorCodeMapping, string | null>>({
    rcxErrorCode: null,
    errorCodeDes: null,
    mappedErrorCode: null,
    mappedErrorDescription: null,
  });
  
  const [touched, setTouched] = useState<Record<keyof ErrorCodeMapping, boolean>>({
    rcxErrorCode: false,
    errorCodeDes: false,
    mappedErrorCode: false,
    mappedErrorDescription: false,
  });
  
  const [isEditing, setIsEditing] = useState(false);
  const [errorCodes, setErrorCodes] = useState<ErrorCode[]>([]);
  const [handlers, setHandlers] = useState<HandlerFunctions | null>(null);

  useEffect(() => {
    if (data) {
      setHandlers(data.handlers);
      setErrorCodes(data.errorCodes || []);
      
      if (data.row && !Array.isArray(data.row)) {
        // Edit mode
        setIsEditing(true);
        setFormData({
          rcxErrorCode: data.row.rcxErrorCode || '',
          errorCodeDes: data.row.errorCodeDes || '',
          mappedErrorCode: data.row.mappedErrorCode || '',
          mappedErrorDescription: data.row.mappedErrorDescription || '',
        });
      } else {
        // Create mode
        setIsEditing(false);
        setFormData({
          rcxErrorCode: '',
          errorCodeDes: '',
          mappedErrorCode: '',
          mappedErrorDescription: '',
        });
      }
    }
  }, [data]);

  const validateField = (name: keyof ErrorCodeMapping, value: string): string | null => {
    switch (name) {
      case 'rcxErrorCode':
        if (!value) return 'Please select error code.';
        break;
      case 'mappedErrorCode':
        if (!value) return 'Please enter mapped error code.';
        break;
      default:
        return null;
    }
    return null;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const fieldName = name as keyof ErrorCodeMapping;
    
    if (fieldName === 'rcxErrorCode') {
      // Find the error code description
      const errCode = errorCodes.find(x => x.value.toString() === value);
      
      setFormData({
        ...formData,
        rcxErrorCode: value,
        errorCodeDes: errCode?.desc || 'Description',
      });
    } else {
      setFormData({
        ...formData,
        [fieldName]: value,
      });
    }
    
    setErrors({
      ...errors,
      [fieldName]: validateField(fieldName, value),
    });
    
    setTouched({
      ...touched,
      [fieldName]: true,
    });
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const fieldName = name as keyof ErrorCodeMapping;
    
    setTouched({
      ...touched,
      [fieldName]: true,
    });
    
    setErrors({
      ...errors,
      [fieldName]: validateField(fieldName, value),
    });
  };

  const isFormValid = () => {
    return (
      !errors.rcxErrorCode &&
      !errors.mappedErrorCode &&
      !!formData.rcxErrorCode &&
      !!formData.mappedErrorCode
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
        {/* Dialog Header */}
        <div className="flex justify-between items-center px-8 pt-6 pb-4">
          <h2 className="text-lg font-medium text-gray-900">
            {isEditing ? 'Edit Error Code Mapping' : 'Create Error Code Mapping'}
          </h2>
          <button 
            onClick={() => onClose(null)}
            className="text-gray-400 hover:text-gray-500 focus:outline-none"
          >
            <FiX className="h-6 w-6" />
          </button>
        </div>
        
        {/* Dialog Content */}
        <div className="px-8 pt-5">
          <div className="space-y-6">
            {/* RCX Error Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                RCX Error Code *
              </label>
              <select
                name="rcxErrorCode"
                value={formData.rcxErrorCode}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isEditing}
                className={`block w-full px-3 py-2 border ${
                  errors.rcxErrorCode && touched.rcxErrorCode ? 'border-red-500' : 'border-gray-300'
                } bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${
                  isEditing ? 'bg-gray-100' : ''
                }`}
              >
                <option value="">Select Error Code</option>
                {errorCodes.map((code) => (
                  <option key={code.value} value={code.value.toString()}>
                    {code.label || code.value}
                  </option>
                ))}
              </select>
              {errors.rcxErrorCode && touched.rcxErrorCode && (
                <p className="mt-1 text-sm text-red-600">{errors.rcxErrorCode}</p>
              )}
            </div>

            {/* Error Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Error Description
              </label>
              <input
                type="text"
                name="errorCodeDes"
                value={formData.errorCodeDes}
                readOnly
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-100 sm:text-sm"
              />
            </div>

            {/* Mapped Error Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mapped Error Code *
              </label>
              <input
                type="text"
                name="mappedErrorCode"
                value={formData.mappedErrorCode}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`block w-full px-3 py-2 border ${
                  errors.mappedErrorCode && touched.mappedErrorCode ? 'border-red-500' : 'border-gray-300'
                } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
                placeholder="Enter Mapped Error Code"
              />
              {errors.mappedErrorCode && touched.mappedErrorCode && (
                <p className="mt-1 text-sm text-red-600">{errors.mappedErrorCode}</p>
              )}
            </div>

            {/* Mapped Error Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mapped Error Description
              </label>
              <input
                type="text"
                name="mappedErrorDescription"
                value={formData.mappedErrorDescription}
                onChange={handleChange}
                onBlur={handleBlur}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Enter Mapped Error Description"
              />
            </div>
          </div>
        </div>
        
        {/* Dialog Footer */}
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

export default CreateEditErrorCodeMapping;