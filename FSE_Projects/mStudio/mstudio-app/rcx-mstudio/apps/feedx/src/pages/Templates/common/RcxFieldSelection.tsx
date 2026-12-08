import { Button, TextField } from '@lm-org/rds';
import { Check, Search, X } from 'lucide-react';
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

const RcxFieldSelection: React.FC<RcxFieldSelectionProps> = ({
  data,
  onClose,
}) => {
  const [options, setOptions] = useState<RCXFieldModel[]>([]);
  const [filteredOptions, setFilteredOptions] = useState<RCXFieldModel[]>([]);
  const [selectedField, setSelectedField] = useState<RCXFieldModel | null>(
    null
  );
  const [rcxProcessLabel, setRcxProcessLabel] = useState<string>('');
  const [searchValue, setSearchValue] = useState<string>('');

  useEffect(() => {
    if (data) {
      setOptions(data.formattedSchema || []);
      setFilteredOptions([...(data.formattedSchema || [])]);
      setSearchValue('');

      // Set selected field if it exists in rowData
      if (data.rowData?.rcxField) {
        const field = data.formattedSchema?.find(
          f => f.value === data.rowData.rcxField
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
    setSearchValue(value);

    const filtered = options.filter(
      x => x?.label?.toLowerCase().indexOf(value.toLowerCase()) > -1
    );

    setFilteredOptions(filtered);

    // Update selected field if it exists in filtered results
    if (data.rowData?.rcxField) {
      const field = filtered.find(f => f.value === data.rowData.rcxField);
      if (field) {
        setSelectedField(field);
      }
    }
  };

  const clearSearch = () => {
    setSearchValue('');
    setFilteredOptions([...options]);
  };

  return (
    <div className="p-0 px-2 max-h-[calc(100vh/1.5-6rem)] h-auto min-h-[12rem] overflow-hidden flex flex-col">
      <div className="flex justify-between items-center mb-2 flex-shrink-0">
        <div className="text-sm font-medium pr-2">RCX Field Selection</div>
        <Button size="icon" onClick={onClose} className="flex-shrink-0">
          <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="py-2 text-xs text-gray-800 flex-1 min-h-0 flex flex-col">
        <div className="border border-gray-200 rounded flex flex-col flex-1 min-h-0">
          {/* Search input */}
          <div className="py-3 px-0.5 flex-shrink-0">
            <TextField
              id="filterRCXField"
              label=""
              placeholder="Search"
              prefix={<Search className="h-3.5 w-3.5" />}
              value={searchValue}
              autoFocus = {true}
              autoComplete="off"
              onChange={filterData}
              suffix={
                searchValue.length > 0 ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearSearch();
                    }}
                    className="flex items-center justify-center w-5 h-5 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-700"
                    aria-label="Clear search"
                  >
                    <X strokeWidth="2" className="w-3 h-3" />
                  </button>
                ) : null
              }
            ></TextField>
          </div>

          <div className="bg-[#eaecf0] py-4 px-2 flex items-center flex-shrink-0 min-h-[2rem]">
            <span className="ml-[16px] px-2 text-xs truncate">{rcxProcessLabel}</span>
          </div>

          <div className="flex-col flex-1 min-h-0 overflow-auto border-t border-gray-200 cursor-pointer">
            {filteredOptions.map((option, index) => (
              <div
                key={index}
                className="py-1.5 px-2 items-center flex hover:bg-blue-50 text-gray-700 min-h-[2rem]"
                onClick={() => selectField(option)}
              >
                <span className="flex w-[18px] flex-shrink-0 justify-center">
                  {selectedField?.value === option.value && (
                    <Check className="h-3.5 w-3.5" />
                  )}
                </span>
                <span className="ml-1.5 truncate text-xs">
                  {option.label}
                  {option.required ? '*' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end mt-2 flex-shrink-0">
        <Button variant="filled" onClick={handleOk} className="min-h-[2.25rem]">
          Ok
        </Button>
      </div>
    </div>
  );
};

export default RcxFieldSelection;
