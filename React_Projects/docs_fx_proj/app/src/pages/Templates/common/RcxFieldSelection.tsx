import { Check, X } from 'lucide-react';
import React, { useState, useEffect } from 'react';

interface RCXFieldModel {
  value: string;
  label: string;
  type: string;
  parentType: string;
  required: boolean;
  minLength: number;
  maxLength: number;
  arrField: string;
}

interface RcxFieldSelectionProps {
  data: {
    rowData: any;
    formattedSchema: RCXFieldModel[];
    properties: any;
    enumData: any;
    handlers: {
      updateForm: (field: RCXFieldModel) => void;
    };
  };
  onClose: () => void;
}

const RcxFieldSelection: React.FC<RcxFieldSelectionProps> = ({ data, onClose }) => {
  const [options, setOptions] = useState<RCXFieldModel[]>([]);
  const [filteredOptions, setFilteredOptions] = useState<RCXFieldModel[]>([]);
  const [selectedField, setSelectedField] = useState<RCXFieldModel | null>(null);
  const [rcxProcessLabel, setRcxProcessLabel] = useState<string>('');

  useEffect(() => {
    if (data) {
      setOptions(data.formattedSchema || []);
      setFilteredOptions([...data.formattedSchema || []]);
      
      // Set selected field if it exists in rowData
      if (data.rowData?.rcxField) {
        const field = data.formattedSchema?.find(
          (f) => f.value === data.rowData.rcxField
        );
        if (field) {
          setSelectedField(field);
        }
      }
      
      // Set RCX process label
      const processValue = data.properties?.rcxProcess;
      if (processValue) {
        const matchingEnum = data.enumData.RCXProcess.find(
          (enumItem: any) => enumItem.value === processValue
        );
        
        if (matchingEnum) {
          setRcxProcessLabel(matchingEnum.label);
        } else {
          setRcxProcessLabel(processValue);
        }
      }
    }
  }, [data]);

  const selectField = (field: RCXFieldModel) => {
    setSelectedField(field);
  };

  const handleOk = () => {
    if (selectedField && data.rowData) {
      data.rowData.rcxField = selectedField.value;
      
      if (selectedField.parentType === 'array') {
        data.rowData.parentType = 'array';
        data.rowData.arrField = selectedField.arrField;
      } else {
        delete data.rowData.rcxFieldArrLen;
        delete data.rowData.parentType;
        delete data.rowData.arrField;
      }
      
      if (data.handlers?.updateForm) {
        data.handlers.updateForm(selectedField);
      }
    }
    
    onClose();
  };

  const filterData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    
    const filtered = options.filter(
      (x) => x?.label?.toLowerCase().indexOf(value.toLowerCase()) > -1
    );
    
    setFilteredOptions(filtered);
    
    // Update selected field if it exists in filtered results
    if (data.rowData?.rcxField) {
      const field = filtered.find(
        (f) => f.value === data.rowData.rcxField
      );
      if (field) {
        setSelectedField(field);
      }
    }
  };

  return (
    <div className="p-0 px-6 h-[575px] overflow-hidden">
      <div className="flex justify-between items-center">
        <div className="text-lg font-medium">RCX Field Selection</div>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
          <X className="h-5 w-5" />
        </button>
      </div>
      
      <div className="py-5 text-sm text-gray-800">
        <div className="border border-gray-200 rounded">
          {/* Search input */}
          <div className="p-2.5 px-0.5">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              </div>
              <input
                type="search"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Search"
                onChange={filterData}
              />
            </div>
          </div>
          
          {/* List header */}
          <div className="bg-gray-100 py-3 px-12 flex items-center">
            {rcxProcessLabel}
          </div>
          
          {/* List of options */}
          <div className="h-[300px] overflow-auto border-t border-gray-200 cursor-pointer">
            {filteredOptions.map((option, index) => (
              <div
                key={index}
                className={`py-0.5 px-4.5 flex items-center hover:bg-blue-50 text-gray-700 ${
                  selectedField?.value === option.value ? 'bg-blue-50' : ''
                }`}
                onClick={() => selectField(option)}
              >
                <span className="w-[30px] flex items-center">
                  {selectedField?.value === option.value && (
                    <Check className="h-4 w-4 text-blue-600" />
                  )}
                </span>
                <span className={selectedField?.value !== option.value ? 'ml-[30px]' : ''}>
                  {option.label}{option.required ? '*' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="flex justify-end">
        <button
          onClick={handleOk}
          className="px-3 py-2 bg-blue-800 text-white rounded text-sm font-medium"
        >
          Ok
        </button>
      </div>
    </div>
  );
};

export default RcxFieldSelection;
