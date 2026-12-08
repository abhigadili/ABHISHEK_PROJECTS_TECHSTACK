import { Snackbar as MuiSnackbar, type SnackbarProps as MuiSnackbarProps } from '@mui/material';
import React from 'react';

export interface SnackbarProps extends MuiSnackbarProps {
  className?: string;
}

export const Snackbar: React.FC<SnackbarProps> = ({ className = '', ...props }) => {
  return (
    <MuiSnackbar
      ContentProps={{
        className: `bg-rds-surface-container text-rds-on-surface shadow-lg rounded-lg ${className}`
      }}
      {...props}
    />
  );
}; 