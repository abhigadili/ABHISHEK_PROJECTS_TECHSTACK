import { Autocomplete as MuiAutocomplete, TextField, type AutocompleteProps as MuiAutocompleteProps } from '@mui/material';
import React from 'react';

export interface AutocompleteOption {
  label: string;
  value: string;
}

export interface AutocompleteProps extends Omit<MuiAutocompleteProps<AutocompleteOption, false, false, false>, 'renderInput' | 'options'> {
  id: string;
  label: string;
  options: AutocompleteOption[];
  value?: AutocompleteOption | null;
  onChange?: (event: React.SyntheticEvent, value: AutocompleteOption | null) => void;
  placeholder?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export const Autocomplete: React.FC<AutocompleteProps> = ({
  id,
  label,
  options,
  value,
  onChange,
  placeholder,
  error,
  helperText,
  disabled = false,
  required = false,
  className = '',
  ...props
}) => {
  return (
    <MuiAutocomplete
      id={id}
      options={options}
      getOptionLabel={(option) => option.label}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`w-full ${className}`}
      slotProps={{
        paper: {
          sx: {
            border: '1px solid var(--md-sys-color-outline-variant)',
            boxShadow: 'var(--md-sys-elevation-2)',
            borderRadius: '8px',
            marginTop: '4px',
          },
        },
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          error={!!error}
          helperText={error || helperText}
          required={required}
          variant="outlined"
          fullWidth
          className="text-rds-on-surface"
          InputProps={{
            ...params.InputProps,
            className: "bg-rds-surface-container text-rds-on-surface"
          }}
        />
      )}
      {...props}
    />
  );
}; 