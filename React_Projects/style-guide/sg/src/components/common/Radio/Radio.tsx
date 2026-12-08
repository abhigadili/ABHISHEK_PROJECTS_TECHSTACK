import { FormControl, FormControlLabel, FormHelperText, Radio as MuiRadio, styled } from '@mui/material';
import React from 'react';
import { Typography } from '../Typography';

export interface RadioProps {
  id: string;
  name: string;
  label: React.ReactNode;
  value: string;
  checked?: boolean;
  disabled?: boolean;
  error?: boolean;
  helperText?: React.ReactNode;
  onChange?: (value: string) => void;
}

const StyledFormControl = styled(FormControl)(({ theme }) => ({
  marginBottom: theme.spacing(1),
}));

const StyledFormControlLabel = styled(FormControlLabel)(() => ({
  '& .MuiFormControlLabel-label': {
    color: 'var(--md-sys-color-on-surface)',
    fontSize: '0.875rem',
  },
}));

const StyledRadio = styled(MuiRadio, {
  shouldForwardProp: (prop) => prop !== 'error',
})<{
  error?: boolean;
}>(({ error }) => ({
  color: error ? 'var(--md-sys-color-error)' : 'var(--md-sys-color-outline)',
  '&.Mui-checked': {
    color: error ? 'var(--md-sys-color-error)' : 'var(--md-sys-color-primary)',
  },
  '&.Mui-disabled': {
    opacity: 0.4,
  },
}));

export const Radio: React.FC<RadioProps> = ({
  id,
  name,
  label,
  value,
  checked = false,
  disabled = false,
  error = false,
  helperText,
  onChange,
}) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!disabled && onChange) {
      onChange(event.target.value);
    }
  };

  return (
    <StyledFormControl error={error}>
      {React.createElement(
        StyledFormControlLabel,
        {
          control: React.createElement(
            StyledRadio,
            {
              id,
              name,
              value,
              checked,
              disabled,
              disableRipple: true,
              onChange: handleChange,
              error,
            } as any
          ),
          label: disabled? label : <Typography variant="label-large" as="h6" className="!font-medium">{label}</Typography>,
        } as any
      )}
      {helperText && (
        <FormHelperText error={error} sx={error ? { color: 'var(--md-sys-color-error)' } : {}}>{helperText}</FormHelperText>
      )}
    </StyledFormControl>
  );
};