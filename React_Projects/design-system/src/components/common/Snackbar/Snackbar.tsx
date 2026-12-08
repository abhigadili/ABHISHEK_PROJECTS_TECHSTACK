import React from 'react';
import { Snackbar as MuiSnackbar, type SnackbarProps as MuiSnackbarProps } from '@mui/material';

export interface SnackbarProps extends MuiSnackbarProps {
  className?: string;
}

export const Snackbar: React.FC<SnackbarProps> = ({ className = '', ...props }) => {
  return (
    <MuiSnackbar
      ContentProps={{
        className: `bg-surface-container text-on-surface shadow-lg rounded-lg ${className}`
      }}
      {...props}
    />
  );
}; 