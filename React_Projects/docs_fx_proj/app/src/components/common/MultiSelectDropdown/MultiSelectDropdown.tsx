import React, { useState, useEffect, useRef } from 'react';
import './MultiSelectDropdown.css';
import { useCommonUtils } from '@/services/useCommonUtilService';

interface Option {
  id: string;
  name: string;
}

interface MultiSelectDropdownProps {
  placeholder?: string;
  label?: string;
  searchPlaceholder?: string;
  selectedValues?: Option[];
  options: Option[];
  callback?: Function;
  isDisabled?: boolean;
  multiple?: boolean;
  fieldName?: string;
  onValueChange?: (options: { input: Option[] | Option | string, fieldName: string }) => void;
  onEmptySelection?: (fieldName: string) => void; // New prop for empty selection events
}

const MultiSelectDropdown: React.FC<MultiSelectDropdownProps> = ({
  placeholder = 'Select Value',
  label = '',
  searchPlaceholder = 'Select Value',
  selectedValues = [],
  options = [],
  callback,
  isDisabled = false,
  multiple = false,
  fieldName = '',
  onValueChange,
  onEmptySelection
}) => {
  const [selectValue, setSelectValue] = useState<Option[]>(selectedValues);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filteredOptions, setFilteredOptions] = useState<Option[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [isIndeterminate, setIsIndeterminate] = useState<boolean>(false);
  const [isChecked, setIsChecked] = useState<boolean>(false);
  const [ellipsisData, setEllipsisData] = useState<string>('');
  const [hasFocused, setHasFocused] = useState<boolean>(false); // Track if dropdown has been focused
  const [dropDownEllipsis, setDropDownEllipsis] = useState<any>({
    matTooltipShowDelay: 500,
    dropDownMaxLength: 20,
    singleSelectedMaxLength: 25,
    multiSelectedMaxLength: 15
  });

  const dropdownRef = useRef<HTMLDivElement>(null);
  const checkboxRef = useRef<HTMLInputElement>(null);
  const optionsRef = useRef<any>(null);
  const selectedValuesRef = useRef<any>(null);
  const filteredOptionsRef = useRef<any>(null);
  const { isEqualObjects } = useCommonUtils();
  // Initialize and filter options
  useEffect(() => {
    if (!optionsRef.current || !(optionsRef.current && isEqualObjects(optionsRef.current, options))) {
      const validOptions = options?.filter(obj => obj && obj.name) || [];
      setFilteredOptions(validOptions.sort((a, b) => a?.name?.localeCompare(b?.name)));
      optionsRef.current = options;
    }
  }, [options]);

  useEffect(() => {
    if (!selectedValuesRef.current || !(selectedValuesRef.current && isEqualObjects(selectedValuesRef.current, selectedValues))) {
      setSelectValue(selectedValues || []);
      selectedValuesRef.current = selectedValues;
    }
  }, [selectedValues]);

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        if (isDropdownOpen) {
          setIsDropdownOpen(false);

          // Check if dropdown was focused but no selection was made
          if (hasFocused && selectValue.length === 0) {
            // Emit the empty selection event
            onEmptySelection && onEmptySelection(fieldName);
          }

          // Reset focus state
          setHasFocused(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen, hasFocused, selectValue, fieldName, onEmptySelection]);

  useEffect(() => {
    if (!optionsRef.current || !(optionsRef.current && isEqualObjects(optionsRef.current, options))) {
      setSelectValue(selectedValues || []);
    }
  }, [options]);

  useEffect(() => {
    filterOptions();
  }, [searchTerm]);

  useEffect(() => {
    if (!filteredOptionsRef.current || !(filteredOptionsRef.current && isEqualObjects(filteredOptionsRef.current, filteredOptions))) {
      setSelectValue(selectedValues || []);
      setToggleAllCheckboxState();
      filteredOptionsRef.current = filteredOptions;
    }
  }, [filteredOptions, selectValue]);

  useEffect(() => {
    setToggleAllCheckboxState();
  }, [selectValue]);

  const filterOptions = () => {
    if (!options) return;
    if (!searchTerm) {
      setFilteredOptions(options.slice());
      return;
    }
    const search = searchTerm.toLowerCase();
    const filtered = options.filter(
      (option) => option.name.toLowerCase().indexOf(search) > -1
    );
    setFilteredOptions(filtered);
  };

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectValue(filteredOptions);
    } else {
      setSelectValue([]);
    }
    emitValueChange(checked ? filteredOptions : []);
  };

  const setToggleAllCheckboxState = () => {
    let filteredLength = 0;
    const optionsData = selectValue?.map(item => item.name).join(', ');
    setEllipsisData(optionsData);
    if (selectValue) {
      const optionsSelected = filteredOptions.length ? filteredOptions : options;
      optionsSelected && optionsSelected.forEach((el) => {
        selectValue.forEach((element) => {
          if (el.name === element.name) {
            filteredLength++;
          }
        });
      });
      setIsChecked(filteredLength > 0 && filteredLength === optionsSelected.length);
      setIsIndeterminate(filteredLength > 0 && filteredLength < optionsSelected.length);
      if (checkboxRef.current) {
        checkboxRef.current.indeterminate = filteredLength > 0 && filteredLength < optionsSelected.length;
      }
    }
  };

  const calculateEllipsisMaxLength = (): number | null => {
    if (selectValue?.length > 1 && selectValue?.length !== options?.length) {
      return dropDownEllipsis?.multiSelectedMaxLength;
    }
    if (selectValue?.length === 1) {
      return dropDownEllipsis?.singleSelectedMaxLength;
    }
    return null;
  };

  const getEllipsisData = (): string => {
    if (multiple && selectValue?.length === options?.length) {
      return 'All Selected';
    } else {
      return ellipsisData;
    }
  };

  const handleValueChange = (option: Option) => {
    let newValue;
    if (multiple) {
      if (selectValue.some(item => item.id === option.id)) {
        newValue = selectValue.filter(item => item.id !== option.id);
      } else {
        newValue = [...selectValue, option];
      }
    } else {
      newValue = [option];
      setIsDropdownOpen(false); // Close dropdown for single select
    }
    setSelectValue(newValue);
    emitValueChange(newValue);
  };

  const emitValueChange = (value: Option[] | Option) => {
    if (value) {
      const options = {
        input: multiple ? value : (Array.isArray(value) ? value[0] : '') || '',
        fieldName: fieldName,
      };
      onValueChange && onValueChange(options);
      callback && callback(options);
    }
  };

  const isOptionSelected = (option: Option): boolean => {
    return selectValue.some(item => item.id === option.id);
  };

  // For tooltip and ellipsis handling
  const truncateText = (text: string, maxLength: number | null): string => {
    if (!maxLength || !text) return text;
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const displaySelectedText = () => {
    if (selectValue.length === 0) return '';
    if (multiple && selectValue.length === options.length) {
      return 'All Selected';
    }
    const maxLength = calculateEllipsisMaxLength();
    const text = selectValue[0]?.name || '';
    const truncated = truncateText(text, maxLength);
    if (selectValue.length > 1) {
      return (
        <>
          <span title={getEllipsisData()}>{truncated}</span>
          <span className="additional-selection">
            (+{selectValue.length - 1} {selectValue.length === 2 ? 'other' : 'others'})
          </span>
        </>
      );
    }
    return <span title={text}>{truncated}</span>;
  };

  // Handle dropdown opening
  const handleDropdownToggle = () => {
    const newState = !isDropdownOpen;
    setIsDropdownOpen(newState);

    // If opening the dropdown, mark as focused
    if (newState) {
      setHasFocused(true);
    }
    // If closing and no selection, trigger the empty selection event
    else if (hasFocused && selectValue.length === 0) {
      onEmptySelection && onEmptySelection(fieldName);
      setHasFocused(false);
    }
  };

  return (
    <div className={`multi-select-dropdown ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`} ref={dropdownRef}>
      {label.length > 0 && <label className="dropdown-label">{label}</label>}
      <div
        className={`dropdown-input ${isDropdownOpen ? 'active' : ''} ${isDisabled ? 'bg-gray-100 text-gray-500' : ''}`}
        onClick={handleDropdownToggle}
      >
        <div className="selected-text">
          {displaySelectedText() || <span className="placeholder">{placeholder}</span>}
        </div>
        <div className="dropdown-arrow">
          <svg viewBox="0 0 24 24" width="24" height="24">
            <path d="M7 10l5 5 5-5z"></path>
          </svg>
        </div>
      </div>
      {isDropdownOpen && !isDisabled && (
        <div className="dropdown-menu">
          <div className="search-container">
            <input
              type="text"
              className="search-input"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
            {multiple && (
              <div className="select-all-option">
                <input
                  type="checkbox"
                  ref={checkboxRef}
                  checked={isChecked}
                  onChange={(e) => toggleSelectAll(e.target.checked)}
                  className="select-all-checkbox"
                />
                <label>Select All</label>
              </div>
            )}
          </div>
          <div className="options-container">
            {filteredOptions.map((option) => (
              <div
                key={option.id}
                className={`option ${isOptionSelected(option) ? 'selected' : ''}`}
                onClick={() => handleValueChange(option)}
              >
                {multiple && (
                  <input
                    type="checkbox"
                    checked={isOptionSelected(option)}
                    onChange={() => { }} // Handled by parent div onClick
                    onClick={(e) => e.stopPropagation()}
                    className="option-checkbox"
                  />
                )}
                <div
                  className="option-text"
                  title={option.name}
                >
                  {truncateText(option.name, dropDownEllipsis.dropDownMaxLength)}
                </div>
              </div>
            ))}
            {filteredOptions.length === 0 && (
              <div className="no-results">No Search Result Found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiSelectDropdown;