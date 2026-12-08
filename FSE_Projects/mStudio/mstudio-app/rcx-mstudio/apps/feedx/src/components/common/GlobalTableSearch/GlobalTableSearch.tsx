import { Search } from 'lucide-react';
import React, { useState } from 'react';

interface GlobalTableSearchProps {
  searchPlaceHolder?: string;
  widthClass?: string;
  onInputValueChange?: (value: string) => void;
  onSearchValueChange?: (value: string) => void;
}

const GlobalTableSearch: React.FC<GlobalTableSearchProps> = ({
  searchPlaceHolder = 'Search By Name',
  widthClass = 'w-[250px]',
  onInputValueChange,
  onSearchValueChange,
}) => {
  const [inputValue, setInputValue] = useState('');

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setInputValue(value);
    if (onInputValueChange) {
      onInputValueChange(value);
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    const value = event.target.value;
    if (onSearchValueChange) {
      onSearchValueChange(value);
    }
  };

  return (
    <div className={`relative ${widthClass}`}>
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search className="h-5 w-5 text-gray-400" />
      </div>
      <input
        type="search"
        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        placeholder={searchPlaceHolder}
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleBlur}
      />
    </div>
  );
};

export default GlobalTableSearch;
