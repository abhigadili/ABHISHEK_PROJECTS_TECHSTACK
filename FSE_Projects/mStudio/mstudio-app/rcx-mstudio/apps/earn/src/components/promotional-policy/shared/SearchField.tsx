import React from 'react';
import { TextField } from '@lm-org/rds';

interface SearchFieldProps {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  startIcon?: React.ReactNode;
  className?: string;
}

const SearchField: React.FC<SearchFieldProps> = ({
  placeholder = "Search...",
  value,
  onChange,
  startIcon,
  className = ""
}) => {
  return (
    <div className={`relative ${className}`}>
      <TextField
        id="search-field"
        label="Search"
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        prefix={startIcon}
      />
    </div>
  );
};

export default SearchField;
