import React from 'react';
import { Checkbox as MuiCheckbox, FormControlLabel, FormHelperText, FormControl, styled } from '@mui/material';

export interface CheckboxProps {
  id: string;
  label: string;
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  error?: boolean;
  helperText?: string | React.ReactNode;
  onChange?: (checked: boolean) => void;
}

const StyledFormControl = styled(FormControl)(({ theme }) => ({
  marginBottom: theme.spacing(1),
  '& .MuiFormHelperText-root.Mui-error': {
    marginLeft: 0,
  },
}));

const StyledFormControlLabel = styled(FormControlLabel)(({ theme }) => ({
  '& .MuiFormControlLabel-label': {
    color: 'var(--md-sys-color-on-surface)',
    fontSize: '0.875rem',
  },
}));

const StyledCheckbox = styled(MuiCheckbox)(({ theme }) => ({
  color: 'var(--md-sys-color-outline)',
  '&.Mui-checked': {
    color: 'var(--md-sys-color-primary)',
  },
  '&.Mui-disabled': {
    opacity: 0.4,
  },
}));

export const Checkbox: React.FC<CheckboxProps> = ({
  id,
  label,
  checked = false,
  indeterminate = false,
  disabled = false,
  error = false,
  helperText,
  onChange,
}) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!disabled && onChange) {
      onChange(event.target.checked);
    }
  };

  return (
    <StyledFormControl error={error}>
      <StyledFormControlLabel
        control={
          <StyledCheckbox
            id={id}
            checked={checked}
            indeterminate={indeterminate}
            disabled={disabled}
            disableRipple
            onChange={handleChange}
          />
        }
        label={label}
      />
      {helperText && (
        <FormHelperText error={error}>{helperText}</FormHelperText>
      )}
    </StyledFormControl>
  );
};