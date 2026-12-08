import { RadioGroup as MuiRadioGroup, FormControlLabel, Radio, FormLabel, FormControl, type RadioGroupProps as MuiRadioGroupProps } from '@mui/material';
import React from 'react';

export interface Option {
  label: React.ReactNode;
  value: string;
  disabled?: boolean;
}

export interface RadioGroupProps extends Omit<MuiRadioGroupProps, 'onChange'> {
  id: string;
  label?: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  row?: boolean;
  error?: boolean;
  required?: boolean;
  className?: string;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  id,
  label,
  options,
  value,
  onChange,
  row = false,
  error = false,
  required = false,
  className = '',
  ...props
}) => {
  return (
    <FormControl
      component="fieldset"
      error={error}
      required={required}
      className={`space-y-2 ${error ? 'text-rds-error' : 'text-rds-on-surface'} ${className}`}
    >
      {label && (
        <FormLabel
          component="legend"
          className="text-label-large font-label text-rds-on-surface"
        >
          {label}
        </FormLabel>
      )}
      <MuiRadioGroup
        row={row}
        value={value}
        onChange={(_, v) => onChange(v)}
        name={id}
        className={row ? 'flex flex-row space-x-4' : 'flex flex-col space-y-2'}
        {...props}
      >
        {options.map((option) => (
          <FormControlLabel
            key={option.value}
            value={option.value}
            control={
              <Radio
                className="text-rds-primary"
                disabled={option.disabled}
              />
            }
            label={
              <span className="text-body-medium font-body text-rds-on-surface">
                {option.label}
              </span>
            }
            disabled={option.disabled}
            className={option.disabled ? 'opacity-50 cursor-not-allowed' : ''}
          />
        ))}
      </MuiRadioGroup>
    </FormControl>
  );
}; 