import React from 'react';
import { Backdrop as MuiBackdrop, type BackdropProps as MuiBackdropProps } from '@mui/material';

export interface BackdropProps extends MuiBackdropProps {
  className?: string;
}

export const Backdrop: React.FC<BackdropProps> = ({ className = '', ...props }) => {
  return (
    <MuiBackdrop
      className={`bg-black/50 backdrop-blur-sm transition-opacity ${className}`}
      {...props}
    />
  );
}; 