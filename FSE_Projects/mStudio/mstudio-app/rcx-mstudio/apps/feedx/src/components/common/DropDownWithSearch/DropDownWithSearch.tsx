import React, { useState, useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import { MdArrowDropDown } from 'react-icons/md';
interface Option {
  id: string;
  name: string;
}
interface DropDownWithSearchProps {
  placeHolder?: string;
  label?: string;
  placeHolderSearchBox?: string;
  selectedValue?: Option[];
  selectBoxOptions?: Option[];
  callback?: Function;
  isDisabled?: boolean;
  multiple?: boolean;
  fieldName?: string;
  isAllSelectedToDisplay?: boolean;
  disabled?: boolean;
  onValueChange?: (options: {
    input: Option[] | string | Option;
    fieldName?: string;
  }) => void;
  onEmptySelection?: (fieldName: string) => void; // New prop for empty selection events
}
const DropDownWithSearch: React.FC<DropDownWithSearchProps> = ({
  placeHolder = 'Select Value',
  label = '',
  placeHolderSearchBox = 'Search',
  selectedValue = [],
  selectBoxOptions = [],
  multiple = false,
  fieldName,
  isAllSelectedToDisplay = true,
  onValueChange,
  callback,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selected, setSelected] = useState<Option[]>(selectedValue || []);
  const [filteredOptions, setFilteredOptions] = useState<Option[]>([]);
  const [isAllSelected, setIsAllSelected] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [ellipsisData, setEllipsisData] = useState('');

  // Dropdown ellipsis configuration
  const dropDownEllipsis = {
    multiSelectedMaxLength: 20,
    singleSelectedMaxLength: 30,
    dropDownMaxLength: 25,
    matTooltipShowDelay: 500,
  };
  useEffect(() => {
    const areEqual =
      selectedValue?.length === selected.length &&
      selectedValue?.every((v, i) => v.id === selected[i]?.id);

    if (!areEqual) {
      setSelected(selectedValue || []);
    }
  }, [selectedValue]);

  useEffect(() => {
    if (selectBoxOptions && selectBoxOptions.length) {
      const filtered = selectBoxOptions
        .filter(option => option && option.name)
        .filter(option =>
          option.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => a.name.localeCompare(b.name));

      setFilteredOptions(filtered);
    }
  }, [selectBoxOptions, searchTerm]);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  useEffect(() => {
    updateEllipsisData();

    // Check if all options are selected
    if (selectBoxOptions && selectBoxOptions.length > 0) {
      setIsAllSelected(selected.length === selectBoxOptions.length);
    }
  }, [selected, selectBoxOptions]);
  const updateEllipsisData = () => {
    setEllipsisData(selected.map(item => item.name).join(', '));
  };
  const toggleDropdown = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
      setIsFocused(true);
    }
  };
  const handleOptionClick = (option: Option) => {
    if (!multiple) {
      setSelected([option]);
      setIsOpen(false);
      emitValueChange([option]);
      return;
    }
    const isSelected = selected.some(item => item.id === option.id);
    let newSelected: Option[];

    if (isSelected) {
      newSelected = selected.filter(item => item.id !== option.id);
    } else {
      newSelected = [...selected, option];
    }

    setSelected(newSelected);
    emitValueChange(newSelected);
  };
  const handleCheckboxChange = (
    option: Option,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    e.stopPropagation();
    handleOptionClick(option);
  };
  const toggleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const selectAll = e.target.checked;
    if (selectAll) {
      setSelected(filteredOptions);
    } else {
      setSelected([]);
    }
    setIsAllSelected(selectAll);
    emitValueChange(selectAll ? filteredOptions : []);
  };
  const emitValueChange = (value: Option[]) => {
    const options = {
      input: multiple ? value : (Array.isArray(value) ? value[0] : '') || '',
      fieldName,
    };
    if (onValueChange) {
      onValueChange(options);
    }
    if (callback) {
      callback(options);
    }
  };
  const isOptionSelected = (option: Option) => {
    return selected.some(item => item.id === option.id);
  };
  const calculateEllipsisMaxLength = (): number | null => {
    if (selected.length > 1 && selected.length !== selectBoxOptions.length) {
      return dropDownEllipsis.multiSelectedMaxLength;
    }
    if (selected.length === 1) {
      return dropDownEllipsis.singleSelectedMaxLength;
    }
    return null;
  };
  const getEllipsisData = (): string => {
    if (isAllSelectedToDisplay && selected.length === selectBoxOptions.length) {
      return 'All Selected';
    } else {
      return ellipsisData;
    }
  };
  const truncateText = (text: string, maxLength: number | null) => {
    if (!maxLength || text.length <= maxLength) return text;
    return `${text.substring(0, maxLength)}...`;
  };
  return (
    <div className="relative" ref={dropdownRef}>
      <div
        className={`relative border ${
          isOpen ? 'border-blue-500' : 'border-gray-300'
        } rounded-md transition-colors ${
          disabled ? 'bg-[#F3F4F6] text-[#6B7280]' : ''
        }`}
      >
        <div
          className={`cursor-pointer relative flex justify-between items-center h-10 pl-3 pr-2`}
          onClick={toggleDropdown}
        >
          <div className="flex-1 truncate">
            {selected.length > 0 ? (
              <div className="flex items-center">
                <span
                  className="truncate text-gray-900 drppdown-search-selected"
                  title={ellipsisData}
                >
                  {truncateText(
                    getEllipsisData(),
                    calculateEllipsisMaxLength()
                  )}
                </span>
                {selected.length > 1 &&
                  selected.length !== selectBoxOptions.length && (
                    <span className="ml-1 text-gray-500">
                      (+{selected.length - 1}{' '}
                      {selected.length === 2 ? 'other' : 'others'})
                    </span>
                  )}
              </div>
            ) : (
              <span className="text-gray-500 text-sm text-[dimgray]">
                {placeHolder}
              </span>
            )}
          </div>
          <div className="ml-2">
            {/* <ChevronDownIcon className={`h-5 w-5 text-gray-400 transition-transform ${isOpen ? 'transform rotate-180' : ''}`} /> */}
            <MdArrowDropDown className="h-5 w-5 transition-transform text-[dimgray]" />
          </div>
        </div>

        {label && (
          <label
            className={`absolute transition-all duration-200 pointer-events-none ${
              isFocused || selected.length > 0 || true
                ? '-top-[0.5rem] left-2 bg-[--md-sys-color-surface] px-1 text-xs text-gray-500'
                : 'top-2 left-3 text-sm text-gray-500'
            }`}
          >
            {label}
          </label>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-[--md-sys-color-surface] border border-gray-200 rounded shadow-md max-h-60 overflow-auto">
          <div className="sticky top-0 bg-[--md-sys-color-surface] border-b border-gray-100 z-[2]">
            <div className="flex items-center px-3 py-2">
              {multiple && (
                <div className="flex items-center pr-2">
                  <input
                    type="checkbox"
                    id="select-all"
                    checked={isAllSelected}
                    onChange={toggleSelectAll}
                    className="input-muselect-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded"
                  />
                </div>
              )}
              <div className="relative flex-1 ">
                <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none">
                  {/* <MagnifyingGlassIcon className="h-4 w-4 text-gray-400" /> */}
                </div>
                <input
                  type="text"
                  className="search-muselect-text block w-full pl-2 pr-3 py-1 border-0 text-sm text-black placeholder-gray-400 focus:outline-none focus:ring-0"
                  placeholder={placeHolderSearchBox}
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  onClick={e => e.stopPropagation()}
                />
              </div>
            </div>
          </div>

          <ul className="py-1">
            {filteredOptions.map(option => (
              <li
                key={option.id}
                className="px-3 py-2 flex items-center text-sm cursor-pointer hover:bg-gray-50"
                onClick={() => handleOptionClick(option)}
                title={option.name}
              >
                {multiple && (
                  <div className="mr-2">
                    <input
                      type="checkbox"
                      checked={isOptionSelected(option)}
                      onChange={e => handleCheckboxChange(option, e)}
                      className="input-muselect-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                  </div>
                )}
                <div className="truncate flex-1 pl-2">
                  {truncateText(
                    option.name,
                    dropDownEllipsis.dropDownMaxLength
                  )}
                </div>
                {!multiple && isOptionSelected(option) && (
                  <Check className="ml-auto h-5 w-5 text-blue-600" />
                )}
              </li>
            ))}
            {filteredOptions.length === 0 && (
              <li className="px-4 py-2 text-sm text-black">
                No Search Result Found
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
export default DropDownWithSearch;
